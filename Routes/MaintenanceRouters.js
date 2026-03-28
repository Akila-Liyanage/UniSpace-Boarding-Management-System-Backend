const express = require('express');
const router = express.Router();

const MaintenanceController = require('../Controlles/MaintenanceControllers');

// Create a maintenance request
router.post('/', MaintenanceController.createMaintenanceRequest);

// List all requests (staff/admin)
router.get('/', MaintenanceController.getAllMaintenanceRequests);

// List requests for a single requester (boarding owner)
router.get('/requester/:requesterId', MaintenanceController.getMaintenanceRequestsByRequester);

// Update status (accept/complete/reject)
router.patch('/:id/status', MaintenanceController.updateMaintenanceStatus);

// Delete request
router.delete('/:id', MaintenanceController.deleteMaintenanceRequest);

module.exports = router;
