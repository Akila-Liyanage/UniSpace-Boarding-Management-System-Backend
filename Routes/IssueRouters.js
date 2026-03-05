const express = require('express');
const router = express.Router();
const IssueController = require('../Controlles/IssueControllers');

// POST  /issues          — tenant submits an issue report
router.post('/', IssueController.createIssue);

// GET   /issues/landlord/:landlordId — landlord views all issues on their boardings
router.get('/landlord/:landlordId', IssueController.getIssuesByLandlord);

// GET   /issues/tenant/:tenantId — tenant views their own submitted issues
router.get('/tenant/:tenantId', IssueController.getIssuesByTenant);

// PUT   /issues/:id/status — update status (open / in-progress / resolved)
router.put('/:id/status', IssueController.updateIssueStatus);

module.exports = router;
