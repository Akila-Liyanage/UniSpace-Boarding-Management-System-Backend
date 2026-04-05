const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const BoardingSchema = new Schema(
    {
        title: { type: String, required: true },
        description: { type: String, required: true },
        price: { type: Number, required: true },
        location: { type: String, required: true },
        nearUniversity: { type: String, default: '' },
        roomType: { type: String, required: true, default: 'Single Room' },
        amenities: [{ type: String }],
        contactName: { type: String, required: true },
        contactPhone: { type: String, default: '' },
        contactEmail: { type: String, default: '' },
        photos: [{ type: String }],
        latitude: { type: Number, default: 0 },
        longitude: { type: Number, default: 0 },
        status: {
            type: String,
            enum: ['pending', 'published', 'rejected', 'booked'],
            default: 'pending',
        },
        landlordId: { type: String, required: true },
        landlordName: { type: String, default: '' },
    },
    { timestamps: true }
);

module.exports = mongoose.model("BoardingModel", BoardingSchema);
