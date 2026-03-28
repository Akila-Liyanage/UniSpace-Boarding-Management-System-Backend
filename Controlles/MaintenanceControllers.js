const MaintenanceRequest = require('../Models/MaintenanceRequestModel');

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

        const now = new Date().toISOString();

        const update = { status };
        if (status === 'accepted') {
            update.acceptedById = acceptedById || '';
            update.acceptedByName = acceptedByName || '';
            update.acceptedAt = now;
        }
        if (status === 'completed') {
            update.completedAt = now;
        }
        if (status === 'rejected') {
            update.rejectedAt = now;
        }

        const request = await MaintenanceRequest.findByIdAndUpdate(id, update, { returnDocument: 'after' });
        if (!request) return res.status(404).json({ success: false, message: 'Maintenance request not found.' });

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
