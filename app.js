//Erp8H5j88Mi3hjID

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

mongoose.connect("")
    .then(() => {
        console.log("✅ Connected to MongoDB");
        
        app.listen(PORT, () => {
            console.log(`🚀 Server running on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error("❌ MongoDB connection error:", err);
    });
