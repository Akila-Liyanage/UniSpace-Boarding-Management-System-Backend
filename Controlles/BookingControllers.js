const Booking = require('../Models/BookingModel');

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
        const booking = await Booking.findByIdAndUpdate(
            id,
            { bookingStatus },
            { new: true }
        );

        if (!booking) {
            return res.status(404).json({ message: "Booking not found" });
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
