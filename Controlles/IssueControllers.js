<<<<<<< HEAD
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
=======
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
>>>>>>> 07418a36efc2ee893de55ac2b6c4735d67f9ac1d
