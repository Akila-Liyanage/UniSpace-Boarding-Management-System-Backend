const IssueReport = require('../Models/IssueModel');

// Tenant submits an issue report for a boarding
const createIssue = async (req, res) => {
    try {
        const {
            boardingId, boardingTitle,
            tenantId, tenantName, tenantEmail,
            landlordId, issueType, priority, description,
        } = req.body;

        if (!boardingId || !tenantId || !landlordId || !description) {
            return res.status(400).json({
                success: false,
                message: 'boardingId, tenantId, landlordId and description are required.',
            });
        }

        const issue = new IssueReport({
            boardingId,
            boardingTitle: boardingTitle || '',
            tenantId,
            tenantName:  tenantName  || '',
            tenantEmail: tenantEmail || '',
            landlordId,
            issueType:   issueType   || 'repairs',
            priority:    priority    || 'medium',
            description,
        });

        await issue.save();
        res.status(201).json({ success: true, issue });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// Landlord fetches all issue reports sent to them
const getIssuesByLandlord = async (req, res) => {
    try {
        const { landlordId } = req.params;
        const issues = await IssueReport.find({ landlordId }).sort({ createdAt: -1 });
        res.json({ issues });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// Landlord updates the status of an issue (open → in-progress → resolved)
const updateIssueStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const allowed = ['open', 'in-progress', 'resolved'];
        if (!allowed.includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status value.' });
        }

        const issue = await IssueReport.findByIdAndUpdate(id, { status }, { new: true });
        if (!issue) return res.status(404).json({ success: false, message: 'Issue not found.' });

        res.json({ success: true, issue });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

module.exports = { createIssue, getIssuesByLandlord, updateIssueStatus };
