const Issue = require('../Models/IssueModel');

// POST — tenant reports a new boarding issue
const createIssue = async (req, res) => {
    const {
        boardingId, boardingTitle,
        tenantId, tenantName, tenantEmail,
        landlordId, issueType, priority, description,
    } = req.body;

    if (!boardingId || !tenantId || !landlordId || !issueType || !description) {
        return res.status(400).json({ message: 'Required fields: boardingId, tenantId, landlordId, issueType, description' });
    }

    try {
        const issue = new Issue({
            boardingId,
            boardingTitle: boardingTitle || '',
            tenantId,
            tenantName: tenantName || '',
            tenantEmail: tenantEmail || '',
            landlordId,
            issueType,
            priority: priority || 'medium',
            description,
            status: 'open',
        });
        await issue.save();
        return res.status(201).json({ success: true, issue });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: 'Failed to create issue report' });
    }
};

// GET — all issues reported to a specific landlord
const getIssuesByLandlord = async (req, res) => {
    const { landlordId } = req.params;
    try {
        const issues = await Issue.find({ landlordId }).sort({ createdAt: -1 });
        return res.status(200).json({ issues });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: 'Failed to fetch issues' });
    }
};

// GET — all issues submitted by a specific tenant
const getIssuesByTenant = async (req, res) => {
    const { tenantId } = req.params;
    try {
        const issues = await Issue.find({ tenantId }).sort({ createdAt: -1 });
        return res.status(200).json({ issues });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: 'Failed to fetch issues' });
    }
};

// PUT — update the status of an issue
const updateIssueStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    if (!['open', 'in-progress', 'resolved'].includes(status)) {
        return res.status(400).json({ message: "Status must be 'open', 'in-progress', or 'resolved'" });
    }

    try {
        const issue = await Issue.findByIdAndUpdate(id, { status }, { new: true });
        if (!issue) return res.status(404).json({ message: 'Issue not found' });
        return res.status(200).json({ success: true, issue });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: 'Failed to update issue status' });
    }
};

module.exports = { createIssue, getIssuesByLandlord, getIssuesByTenant, updateIssueStatus };
