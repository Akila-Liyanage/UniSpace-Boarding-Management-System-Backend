<<<<<<< HEAD
const mongoose = require("mongoose");
=======
const mongoose = require('mongoose');
>>>>>>> 07418a36efc2ee893de55ac2b6c4735d67f9ac1d
const Schema = mongoose.Schema;

const IssueSchema = new Schema(
    {
        boardingId:    { type: String, required: true },
        boardingTitle: { type: String, default: '' },
        tenantId:      { type: String, required: true },
        tenantName:    { type: String, default: '' },
        tenantEmail:   { type: String, default: '' },
        landlordId:    { type: String, required: true },
<<<<<<< HEAD
        issueType:     { type: String, enum: ['cleaning', 'plumbing', 'electrical', 'repairs'], default: 'repairs' },
        priority:      { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
        description:   { type: String, required: true },
        status:        { type: String, enum: ['open', 'in-progress', 'resolved'], default: 'open' },
=======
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
>>>>>>> 07418a36efc2ee893de55ac2b6c4735d67f9ac1d
    },
    { timestamps: true }
);

<<<<<<< HEAD
module.exports = mongoose.model("IssueReport", IssueSchema);
=======
module.exports = mongoose.model('IssueModel', IssueSchema);
>>>>>>> 07418a36efc2ee893de55ac2b6c4735d67f9ac1d
