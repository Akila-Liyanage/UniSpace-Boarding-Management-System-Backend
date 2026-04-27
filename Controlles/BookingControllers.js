const Booking = require('../Models/BookingModel');
const Boarding = require('../Models/BoardingModel');
const { createNotification } = require('./NotificationHelpers');

// GET all bookings (admin)
const getAllBookings = async (req, res) => {
    try {
        const bookings = await Booking.find().sort({ createdAt: -1 });
        return res.status(200).json({ bookings });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Failed to fetch bookings" });
    }
};

// GET bookings for a specific landlord
const getBookingsByLandlord = async (req, res) => {
    const { landlordId } = req.params;
    try {
        const bookings = await Booking.find({ landlordId }).sort({ createdAt: -1 });
        return res.status(200).json({ bookings });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Failed to fetch bookings" });
    }
};

// POST create new booking
const createBooking = async (req, res) => {
    const {
        boardingId,
        boardingTitle,
        landlordId,
        landlordName,
        clientName,
        clientEmail,
        clientPhone,
        paymentCardLast4,
    } = req.body;

    if (!boardingId || !clientName || !clientEmail || !landlordId) {
        return res.status(400).json({ message: "Required fields missing" });
    }

    try {
        const booking = new Booking({
            boardingId,
            boardingTitle,
            landlordId,
            landlordName,
            clientName,
            clientEmail,
            clientPhone,
            paymentCardLast4,
            paymentStatus: 'completed',
            bookingStatus: 'active',
        });

        await booking.save();

        const boarding = await Boarding.findById(boardingId).select('title contactEmail landlordName');
        await createNotification({
            recipientEmail: boarding?.contactEmail || '',
            type: 'booking',
            title: 'New booking received',
            message: `${clientName} booked ${boardingTitle || boarding?.title || 'a boarding'}.
Click to review the booking details.`,
            meta: { bookingId: booking._id.toString(), boardingId, status: 'active' },
        });

        await createNotification({
            recipientEmail: clientEmail,
            type: 'booking',
            title: 'Booking payment received',
            message: `Your booking for ${boardingTitle || boarding?.title || 'this boarding'} has been received successfully.`,
            meta: { bookingId: booking._id.toString(), boardingId, status: 'active' },
        });

        return res.status(201).json({ message: "Booking created successfully", booking });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Failed to create booking" });
    }
};

// GET a single booking by ID
const getBookingById = async (req, res) => {
    const { id } = req.params;
    try {
        const booking = await Booking.findById(id);
        if (!booking) return res.status(404).json({ message: 'Booking not found' });
        return res.status(200).json({ booking });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: 'Failed to fetch booking' });
    }
};

// PUT update booking status
const updateBookingStatus = async (req, res) => {
    const { id } = req.params;
    const { bookingStatus } = req.body;

    if (!bookingStatus || !['active', 'cancelled', 'completed'].includes(bookingStatus)) {
        return res.status(400).json({ message: "Invalid booking status" });
    }

    try {
        const existingBooking = await Booking.findById(id);
        const booking = await Booking.findByIdAndUpdate(
            id,
            { bookingStatus },
            { new: true }
        );

        if (!booking) {
            return res.status(404).json({ message: "Booking not found" });
        }

        if (existingBooking?.clientEmail) {
            const statusTitle = bookingStatus === 'active'
                ? 'Booking approved'
                : bookingStatus === 'cancelled'
                    ? 'Booking cancelled'
                    : 'Booking completed';

            const statusMessage = bookingStatus === 'active'
                ? `Your booking for ${booking.boardingTitle || 'this boarding'} has been approved by admin.`
                : bookingStatus === 'cancelled'
                    ? `Your booking for ${booking.boardingTitle || 'this boarding'} has been cancelled.`
                    : `Your booking for ${booking.boardingTitle || 'this boarding'} is now completed.`;

            await createNotification({
                recipientEmail: existingBooking.clientEmail,
                type: 'booking',
                title: statusTitle,
                message: statusMessage,
                meta: { bookingId: booking._id.toString(), boardingId: booking.boardingId, status: bookingStatus },
            });
        }

        return res.status(200).json({ message: "Booking status updated", booking });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Failed to update booking status" });
    }
};

// DELETE a booking
const deleteBooking = async (req, res) => {
    const { id } = req.params;
    try {
        const booking = await Booking.findByIdAndDelete(id);
        if (!booking) return res.status(404).json({ message: "Booking not found" });
        return res.status(200).json({ message: "Booking deleted successfully" });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Failed to delete booking" });
    }
};

module.exports = {
    getAllBookings,
    getBookingsByLandlord,
    getBookingById,
    createBooking,
    updateBookingStatus,
    deleteBooking,
};
