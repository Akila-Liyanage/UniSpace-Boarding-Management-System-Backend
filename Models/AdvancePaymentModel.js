const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const PLATFORM_FEE_PCT = 0.12;

const AdvancePaymentSchema = new Schema(
    {
        boardingId:     { type: String, required: true },
        boardingTitle:  { type: String, default: '' },
        tenantId:       { type: String, required: true },
        tenantName:     { type: String, default: '' },
        tenantEmail:    { type: String, default: '' },
        landlordId:     { type: String, required: true },
        landlordName:   { type: String, default: '' },
        amount:         { type: Number, required: true },          // Total advance paid by tenant
        platformFee:    { type: Number, required: true },          // 12% goes to BoardingFinder
        landlordAmount: { type: Number, required: true },          // 88% goes to landlord
        paymentMethod:  { type: String, enum: ['card', 'bank_transfer', 'cash'], default: 'card' },
        status:         { type: String, enum: ['pending', 'confirmed', 'released', 'refunded'], default: 'pending' },
        notes:          { type: String, default: '' },
    },
    { timestamps: true }
);

AdvancePaymentSchema.statics.PLATFORM_FEE_PCT = PLATFORM_FEE_PCT;

module.exports = mongoose.model("AdvancePayment", AdvancePaymentSchema);
