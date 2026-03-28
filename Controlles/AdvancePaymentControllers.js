const AdvancePayment = require('../Models/AdvancePaymentModel');
const Boarding = require('../Models/BoardingModel');

const PLATFORM_FEE_PCT = 0.12;

// POST /advances  — tenant submits an advance payment
const createPayment = async (req, res) => {
    try {
        const {
            boardingId, boardingTitle,
            tenantId, tenantName, tenantEmail,
            landlordId, landlordName,
            amount, paymentMethod, notes,
        } = req.body;

        if (!boardingId || !tenantId || !landlordId || !amount) {
            return res.status(400).json({
                success: false,
                message: 'boardingId, tenantId, landlordId and amount are required.',
            });
        }

        const amt = Number(amount);
        if (isNaN(amt) || amt <= 0) {
            return res.status(400).json({ success: false, message: 'amount must be a positive number.' });
        }

        // Fetch boarding to validate amount against actual rent price
        const boarding = await Boarding.findById(boardingId);
        if (!boarding) {
            return res.status(404).json({ success: false, message: 'Boarding not found.' });
        }

        // Validation: amount must be at least 50% of monthly rent, but not more than 100%
        const minAdvance = boarding.price / 2;
        const maxAdvance = boarding.price;
        
        if (amt < minAdvance) {
            return res.status(400).json({
                success: false,
                message: `Minimum advance is 50% of monthly rent: LKR ${minAdvance.toLocaleString()}`
            });
        }
        
        if (amt > maxAdvance) {
            return res.status(400).json({
                success: false,
                message: `Maximum advance is the full monthly rent: LKR ${maxAdvance.toLocaleString()}`
            });
        }

        const platformFee    = Math.round(amt * PLATFORM_FEE_PCT);
        const landlordAmount = amt - platformFee;

        const payment = new AdvancePayment({
            boardingId,
            boardingTitle:  boardingTitle  || '',
            tenantId,
            tenantName:     tenantName     || '',
            tenantEmail:    tenantEmail    || '',
            landlordId,
            landlordName:   landlordName   || '',
            amount:         amt,
            platformFee,
            landlordAmount,
            paymentMethod:  paymentMethod  || 'card',
            notes:          notes          || '',
        });

        await payment.save();
        res.status(201).json({ success: true, payment });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// GET /advances  — finance manager gets all payments
const getAllPayments = async (req, res) => {
    try {
        const payments = await AdvancePayment.find().sort({ createdAt: -1 });
        res.json({ success: true, payments });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// GET /advances/tenant/:tenantId  — tenant sees their own payments
const getPaymentsByTenant = async (req, res) => {
    try {
        const { tenantId } = req.params;
        const payments = await AdvancePayment.find({ tenantId }).sort({ createdAt: -1 });
        res.json({ success: true, payments });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// PUT /advances/:id/status  — finance manager updates status
const updatePaymentStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const allowed = ['pending', 'confirmed', 'released', 'refunded'];
        if (!allowed.includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status value.' });
        }

        const payment = await AdvancePayment.findByIdAndUpdate(id, { status }, { new: true });
        if (!payment) return res.status(404).json({ success: false, message: 'Payment not found.' });

        res.json({ success: true, payment });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

module.exports = { createPayment, getAllPayments, getPaymentsByTenant, updatePaymentStatus };
