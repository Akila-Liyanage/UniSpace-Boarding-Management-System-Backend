const AdvancePayment = require('../Models/AdvancePaymentModel');
const { createNotification } = require('./NotificationHelpers');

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

        await createNotification({
            recipientRole: 'finance_manager',
            type: 'payment',
            title: 'Advance payment received',
            message: `${tenantName || 'A tenant'} submitted LKR ${amt.toLocaleString()} for ${boardingTitle || 'a boarding'}.`,
            meta: { advanceId: payment._id.toString(), boardingId, tenantId, status: 'pending' },
        });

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

        const previousPayment = await AdvancePayment.findById(id);
        const payment = await AdvancePayment.findByIdAndUpdate(id, { status }, { new: true });
        if (!payment) return res.status(404).json({ success: false, message: 'Payment not found.' });

        if (previousPayment?.tenantEmail) {
            const statusTitle = status === 'confirmed'
                ? 'Advance payment confirmed'
                : status === 'released'
                    ? 'Advance payment released'
                    : status === 'refunded'
                        ? 'Advance payment refunded'
                        : 'Advance payment pending';

            const statusMessage = status === 'confirmed'
                ? `Your advance payment for ${payment.boardingTitle || 'this boarding'} has been confirmed.`
                : status === 'released'
                    ? `Your advance payment for ${payment.boardingTitle || 'this boarding'} has been released.`
                    : status === 'refunded'
                        ? `Your advance payment for ${payment.boardingTitle || 'this boarding'} has been refunded.`
                        : `Your advance payment for ${payment.boardingTitle || 'this boarding'} is still pending.`;

            await createNotification({
                recipientEmail: previousPayment.tenantEmail,
                type: 'payment',
                title: statusTitle,
                message: statusMessage,
                meta: { advanceId: payment._id.toString(), boardingId: payment.boardingId, status },
            });
        }

        res.json({ success: true, payment });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

module.exports = { createPayment, getAllPayments, getPaymentsByTenant, updatePaymentStatus };
