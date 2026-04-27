const MaintenanceRequest = require('../Models/MaintenanceRequestModel');
const { createNotification } = require('./NotificationHelpers');
const User = require('../Models/UserModel');

const createMaintenanceRequest = async (req, res) => {
    try {
        const {
            requesterId,
            requesterName,
            requesterEmail,
            requesterPhone,
            address,
            category,
            priority,
            preferredDate,
            preferredTime,
            description,
        } = req.body;

        if (!requesterId || !address || !category || !preferredDate || !description) {
            return res.status(400).json({
                success: false,
                message: 'Required fields: requesterId, address, category, preferredDate, description',
            });
        }

        const request = new MaintenanceRequest({
            requesterId,
            requesterName: requesterName || '',
            requesterEmail: requesterEmail || '',
            requesterPhone: requesterPhone || '',
            address,
            category,
            priority: priority || 'medium',
            preferredDate,
            preferredTime: preferredTime || '',
            description,
            status: 'pending',
        });

        await request.save();
        return res.status(201).json({ success: true, request });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ success: false, message: 'Failed to create maintenance request' });
    }
};

const getAllMaintenanceRequests = async (req, res) => {
    try {
        const { status, category } = req.query;
        const filter = {};

        if (status) filter.status = status;
        if (category) filter.category = category;

        const requests = await MaintenanceRequest.find(filter).sort({ createdAt: -1 });
        return res.status(200).json({ success: true, requests });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ success: false, message: 'Failed to fetch maintenance requests' });
    }
};

const getMaintenanceRequestsByRequester = async (req, res) => {
    try {
        const { requesterId } = req.params;
        const requests = await MaintenanceRequest.find({ requesterId }).sort({ createdAt: -1 });
        return res.status(200).json({ success: true, requests });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ success: false, message: 'Failed to fetch requester maintenance requests' });
    }
};

const updateMaintenanceStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            status,
            acceptedById,
            acceptedByName,
        } = req.body;

        const allowed = ['pending', 'accepted', 'completed', 'rejected'];
        if (!allowed.includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status value.' });
        }

        const existing = await MaintenanceRequest.findById(id);
        if (!existing) return res.status(404).json({ success: false, message: 'Maintenance request not found.' });

        const prevStatus = existing.status;
        const now = new Date().toISOString();

        existing.status = status;
        if (status === 'accepted') {
            existing.acceptedById = acceptedById || '';
            existing.acceptedByName = acceptedByName || '';
            existing.acceptedAt = now;
        }
        if (status === 'completed') {
            existing.completedAt = now;
        }
        if (status === 'rejected') {
            existing.rejectedAt = now;
        }

        const request = await existing.save();

        // Notify the requester (boarding owner) when staff updates the request.
        // Uses recipientEmail because frontend queries notifications by email.
        if (prevStatus !== status) {
            let recipientEmail = String(request.requesterEmail || '').trim().toLowerCase();
            if (!recipientEmail && request.requesterId) {
                try {
                    const u = await User.findById(request.requesterId);
                    recipientEmail = String(u?.email || '').trim().toLowerCase();
                } catch {
                    // ignore lookup failure
                }
            }

            if (!recipientEmail) {
                return res.status(200).json({ success: true, request });
            }

            const categoryLabel = String(request.category || 'maintenance');
            const addressText = request.address ? ` (${request.address})` : '';

            if (status === 'accepted') {
                await createNotification({
                    recipientEmail,
                    type: 'system',
                    title: 'Maintenance request accepted',
                    message: `Your ${categoryLabel} request${addressText} has been accepted${request.acceptedByName ? ` by ${request.acceptedByName}` : ''}.`,
                    meta: { maintenanceId: String(request._id), status, category: request.category },
                });
            }

            if (status === 'completed') {
                await createNotification({
                    recipientEmail,
                    type: 'system',
                    title: 'Maintenance request completed',
                    message: `Your ${categoryLabel} request${addressText} has been completed.`,
                    meta: { maintenanceId: String(request._id), status, category: request.category },
                });
            }

            if (status === 'rejected') {
                await createNotification({
                    recipientEmail,
                    type: 'system',
                    title: 'Maintenance request rejected',
                    message: `Your ${categoryLabel} request${addressText} has been rejected.`,
                    meta: { maintenanceId: String(request._id), status, category: request.category },
                });
            }
        }

        return res.status(200).json({ success: true, request });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ success: false, message: 'Failed to update maintenance request status' });
    }
};

const deleteMaintenanceRequest = async (req, res) => {
    try {
        const { id } = req.params;
        const request = await MaintenanceRequest.findByIdAndDelete(id);
        if (!request) return res.status(404).json({ success: false, message: 'Maintenance request not found.' });
        return res.status(200).json({ success: true, message: 'Maintenance request deleted successfully' });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ success: false, message: 'Failed to delete maintenance request' });
    }
};

module.exports = {
    createMaintenanceRequest,
    getAllMaintenanceRequests,
    getMaintenanceRequestsByRequester,
    updateMaintenanceStatus,
    deleteMaintenanceRequest,
};
