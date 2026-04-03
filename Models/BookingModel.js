const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const BookingSchema = new Schema(
    {
        boardingId: { type: String, required: true },
        boardingTitle: { type: String, required: true },
        landlordId: { type: String, required: true },
        landlordName: { type: String, default: '' },
        
        clientName: { type: String, required: true },
        clientEmail: { type: String, required: true },
        clientPhone: { type: String, default: '' },
        
        paymentCardLast4: { type: String, default: '' },
        paymentStatus: {
            type: String,
            enum: ['pending', 'completed', 'failed'],
            default: 'completed',
        },
        
        bookingStatus: {
            type: String,
            enum: ['active', 'cancelled', 'completed'],
            default: 'active',
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("BookingModel", BookingSchema);
