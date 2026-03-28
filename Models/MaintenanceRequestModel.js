const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const MaintenanceRequestSchema = new Schema(
    {
        requesterId: { type: String, required: true },
        requesterName: { type: String, default: '' },
        requesterEmail: { type: String, default: '' },
        requesterPhone: { type: String, default: '' },

        address: { type: String, required: true },

        category: {
            type: String,
            required: true,
            enum: ['plumbing', 'electrical', 'ac', 'general', 'repairs', 'cleaning', 'other'],
            default: 'general',
        },
        priority: {
            type: String,
            required: true,
            enum: ['low', 'medium', 'high'],
            default: 'medium',
        },

        preferredDate: { type: String, required: true },
        preferredTime: { type: String, default: '' },

        description: { type: String, required: true },

        status: {
            type: String,
            enum: ['pending', 'accepted', 'completed', 'rejected'],
            default: 'pending',
        },

        acceptedById: { type: String, default: '' },
        acceptedByName: { type: String, default: '' },
        acceptedAt: { type: String, default: '' },

        completedAt: { type: String, default: '' },
        rejectedAt: { type: String, default: '' },
    },
    { timestamps: true }
);

module.exports = mongoose.model('MaintenanceRequestModel', MaintenanceRequestSchema);
