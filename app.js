
//b7Q8uKQAyqul7pUs
const path = require("path");
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const routes = require("./Routes/UserRouters");
const boardingRoutes = require("./Routes/BoardingRouters");
const bookingRoutes = require("./Routes/BookingRouters");
const chatRoutes = require("./Routes/ChatRouters");
const issueRoutes = require("./Routes/IssueRouters");
const advanceRoutes = require("./Routes/AdvancePaymentRouters");
const maintenanceRoutes = require("./Routes/MaintenanceRouters");
const notificationRoutes = require("./Routes/NotificationRouters");
const app = express();

console.log(`🔐 Google Sign-In configured: ${process.env.GOOGLE_CLIENT_ID ? 'YES' : 'NO'}`);

// Middleware
app.use(express.json());
app.use(cors());

// Serve uploaded photos as static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use("/users", routes);
app.use("/boardings", boardingRoutes);
app.use("/bookings", bookingRoutes);
app.use("/chat", chatRoutes);
app.use("/issues", issueRoutes);
app.use("/advances", advanceRoutes);
app.use("/maintenance", maintenanceRoutes);
app.use("/notifications", notificationRoutes);

// MongoDB connection
const PORT = process.env.PORT || 5000;

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is not configured in ITPM-Back/.env');
}

module.exports = app;

if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
    app.listen(PORT, () => {
        console.log(`🚀 Server running on port ${PORT}`);
    });
}

mongoose.connect(MONGODB_URI)
    .then(() => {
        console.log("✅ Connected to MongoDB");
    })
    .catch((err) => {
        console.error("❌ MongoDB connection error:", err);
    });

