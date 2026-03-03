const express = require('express');
const router = express.Router();
const AdvancePaymentController = require('../Controlles/AdvancePaymentControllers');

// Tenant submits a new advance payment
router.post('/', AdvancePaymentController.createPayment);

// Finance manager fetches all advance payments
router.get('/', AdvancePaymentController.getAllPayments);

// Tenant fetches their own payments
router.get('/tenant/:tenantId', AdvancePaymentController.getPaymentsByTenant);

// Finance manager updates payment status
router.put('/:id/status', AdvancePaymentController.updatePaymentStatus);

module.exports = router;
