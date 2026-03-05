const express = require('express');
const router = express.Router();
const IssueController = require('../Controlles/IssueControllers');

<<<<<<< HEAD
// Tenant submits a new issue report
router.post('/', IssueController.createIssue);

// Landlord fetches all their issue reports
router.get('/landlord/:landlordId', IssueController.getIssuesByLandlord);

// Landlord updates the status of an issue
=======
// POST  /issues          — tenant submits an issue report
router.post('/', IssueController.createIssue);

// GET   /issues/landlord/:landlordId — landlord views all issues on their boardings
router.get('/landlord/:landlordId', IssueController.getIssuesByLandlord);

// GET   /issues/tenant/:tenantId — tenant views their own submitted issues
router.get('/tenant/:tenantId', IssueController.getIssuesByTenant);

// PUT   /issues/:id/status — update status (open / in-progress / resolved)
>>>>>>> 07418a36efc2ee893de55ac2b6c4735d67f9ac1d
router.put('/:id/status', IssueController.updateIssueStatus);

module.exports = router;
