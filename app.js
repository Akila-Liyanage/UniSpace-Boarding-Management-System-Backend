
//b7Q8uKQAyqul7pUs
require('dotenv').config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const routes = require("./Routes/UserRouters"); // Match your filename
const app = express();

// Middleware
app.use(express.json());//shoud be in upto app.use("/users", routes);
app.use(cors());

// Routes
app.use("/users", routes);

// MongoDB connection
const PORT = process.env.PORT || 5000;

const MONGODB_URI = process.env.MONGODB_URI || "mongodb+srv://admin:b7Q8uKQAyqul7pUs@cluster0.rgvr9ow.mongodb.net/";

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});

mongoose.connect(MONGODB_URI)
    .then(() => {
        console.log("✅ Connected to MongoDB");
    })
    .catch((err) => {
        console.error("❌ MongoDB connection error:", err);
    });
