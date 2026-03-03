const express = require('express');
const router = express.Router();
const IssueController = require('../Controlles/IssueControllers');

// Tenant submits a new issue report
router.post('/', IssueController.createIssue);

// Landlord fetches all their issue reports
router.get('/landlord/:landlordId', IssueController.getIssuesByLandlord);

// Landlord updates the status of an issue
router.put('/:id/status', IssueController.updateIssueStatus);

module.exports = router;
