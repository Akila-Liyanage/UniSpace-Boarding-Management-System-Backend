const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const IssueSchema = new Schema(
    {
        boardingId:    { type: String, required: true },
        boardingTitle: { type: String, default: '' },
        tenantId:      { type: String, required: true },
        tenantName:    { type: String, default: '' },
        tenantEmail:   { type: String, default: '' },
        landlordId:    { type: String, required: true },
        issueType: {
            type: String,
            required: true,
            enum: ['cleaning', 'plumbing', 'electrical', 'repairs'],
            default: 'repairs',
        },
        priority: {
            type: String,
            required: true,
            enum: ['low', 'medium', 'high'],
            default: 'medium',
        },
        description: { type: String, required: true },
        status: {
            type: String,
            enum: ['open', 'in-progress', 'resolved'],
            default: 'open',
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("IssueModel", IssueSchema);
