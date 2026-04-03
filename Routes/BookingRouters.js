const express = require('express');
const router = express.Router();
const BookingController = require('../Controlles/BookingControllers');

// Routes
router.get('/', BookingController.getAllBookings);
router.get('/landlord/:landlordId', BookingController.getBookingsByLandlord);
router.get('/:id', BookingController.getBookingById);
router.post('/', BookingController.createBooking);
router.put('/:id/status', BookingController.updateBookingStatus);
router.delete('/:id', BookingController.deleteBooking);

module.exports = router;
