const Boarding = require('../Models/BoardingModel');
const User = require('../Models/UserModel');
const { createNotification } = require('./NotificationHelpers');

// GET all boardings (admin)
const getAllBoardings = async (req, res) => {
    try {
        const boardings = await Boarding.find().sort({ createdAt: -1 });
        return res.status(200).json({ boardings });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Failed to fetch boardings" });
    }
};

// GET only published boardings (public browse page)
const getPublishedBoardings = async (req, res) => {
    try {
        const boardings = await Boarding.find({ status: 'published' }).sort({ createdAt: -1 });
        return res.status(200).json({ boardings });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Failed to fetch published boardings" });
    }
};

// GET boardings submitted by a specific landlord
const getBoardingsByLandlord = async (req, res) => {
    const { landlordId } = req.params;
    try {
        const boardings = await Boarding.find({ landlordId }).sort({ createdAt: -1 });
        return res.status(200).json({ boardings });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Failed to fetch landlord boardings" });
    }
};

// POST create new boarding submission
const createBoarding = async (req, res) => {
    const {
        title, description, price, location,
        nearUniversity, roomType, amenities,
        contactName, contactPhone, contactEmail,
        landlordId, landlordName, latitude, longitude
    } = req.body;

    if (!title || !description || !price || !location || !landlordId || !contactName) {
        return res.status(400).json({ message: "Required fields: title, description, price, location, contactName, landlordId" });
    }

    // photos stored as relative URL paths
    const photos = req.files ? req.files.map(f => `/uploads/${f.filename}`) : [];

    // amenities sent as JSON string from frontend
    let amenitiesArr = [];
    if (amenities) {
        try {
            amenitiesArr = JSON.parse(amenities);
        } catch {
            amenitiesArr = Array.isArray(amenities) ? amenities : [amenities];
        }
    }

    try {
        const boarding = new Boarding({
            title, description,
            price: Number(price),
            location,
            latitude: latitude ? Number(latitude) : 0,
            longitude: longitude ? Number(longitude) : 0,
            nearUniversity: nearUniversity || '',
            roomType: roomType || 'Single Room',
            amenities: amenitiesArr,
            contactName,
            contactPhone: contactPhone || '',
            contactEmail: contactEmail || '',
            photos,
            landlordId,
            landlordName: landlordName || '',
            status: 'pending',
        });
        await boarding.save();
        return res.status(201).json({ boarding });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Failed to save boarding" });
    }
};

// PUT update boarding status (admin: publish / reject)
const updateBoardingStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    if (!['pending', 'published', 'rejected', 'booked'].includes(status)) {
        return res.status(400).json({ message: "Invalid status value" });
    }

    try {
        const previousBoarding = await Boarding.findById(id);
        const boarding = await Boarding.findByIdAndUpdate(id, { status }, { new: true });
        if (!boarding) return res.status(404).json({ message: "Boarding not found" });

        if (previousBoarding && previousBoarding.landlordId) {
            // Find user by ID or try to find by contact name/email if landlordId is just a name
            let landlord = null;
            if (previousBoarding.landlordId.match(/^[0-9a-fA-F]{24}$/)) {
                landlord = await User.findById(previousBoarding.landlordId);
            }

            // Fallback: If no user found by ID, try to find by contact email
            if (!landlord && previousBoarding.contactEmail) {
                landlord = await User.findOne({ email: previousBoarding.contactEmail });
            }

            if (landlord && landlord.email) {
                const title = status === 'published'
                    ? 'Boarding Approved'
                    : status === 'rejected'
                        ? 'Boarding Rejected'
                        : status === 'booked'
                            ? 'Boarding Booked'
                            : `Status Update: ${status}`;

                const message = status === 'published'
                    ? `Good news! Your listing "${boarding.title}" has been approved and is now visible.`
                    : status === 'rejected'
                        ? `Unfortunately, your listing "${boarding.title}" was not approved.`
                        : status === 'booked'
                            ? `Listing "${boarding.title}" is now marked as booked.`
                            : `Your listing "${boarding.title}" status changed to ${status}.`;

                console.log(`[DEBUG] Notifying landlord ${landlord.email} for status ${status}`);
                await createNotification({
                    recipientEmail: landlord.email,
                    recipientRole: landlord.userType || 'landlord',
                    type: 'system',
                    title,
                    message,
                    meta: { boardingId: boarding._id.toString(), status },
                });
            } else {
                console.log("[DEBUG] Could not find landlord user to notify for landlordId:", previousBoarding.landlordId);
            }
        }

        return res.status(200).json({ boarding });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Failed to update status" });
    }
};

// PUT update boarding details
const updateBoarding = async (req, res) => {
    const { id } = req.params;
    const {
        title, description, price, location,
        nearUniversity, roomType, amenities,
        contactName, contactPhone, contactEmail,
        latitude, longitude
    } = req.body;

    let updateData = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (location !== undefined) updateData.location = location;
    if (nearUniversity !== undefined) updateData.nearUniversity = nearUniversity;
    if (roomType !== undefined) updateData.roomType = roomType;
    if (contactName !== undefined) updateData.contactName = contactName;
    if (contactPhone !== undefined) updateData.contactPhone = contactPhone;
    if (contactEmail !== undefined) updateData.contactEmail = contactEmail;
    
    if (price !== undefined) updateData.price = Number(price);
    if (latitude !== undefined) updateData.latitude = Number(latitude);
    if (longitude !== undefined) updateData.longitude = Number(longitude);

    if (amenities !== undefined) {
        try {
            updateData.amenities = JSON.parse(amenities);
        } catch {
            updateData.amenities = Array.isArray(amenities) ? amenities : [amenities];
        }
    }

    if (req.files && req.files.length > 0) {
        updateData.photos = req.files.map(f => `/uploads/${f.filename}`);
    }

    try {
        const boarding = await Boarding.findByIdAndUpdate(id, updateData, { new: true });
        if (!boarding) return res.status(404).json({ message: "Boarding not found" });
        return res.status(200).json({ boarding });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Failed to update boarding" });
    }
};

// GET a single boarding by ID
const getBoardingById = async (req, res) => {
    const { id } = req.params;
    try {
        const boarding = await Boarding.findById(id);
        if (!boarding) return res.status(404).json({ message: 'Boarding not found' });
        return res.status(200).json({ boarding });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: 'Failed to fetch boarding' });
    }
};

// DELETE a boarding
const deleteBoarding = async (req, res) => {
    const { id } = req.params;
    const requesterId = req.body?.requesterId || req.query?.requesterId;
    const requesterRole = String(req.body?.requesterRole || req.query?.requesterRole || '').toLowerCase();
    try {
        const boarding = await Boarding.findById(id);
        if (!boarding) return res.status(404).json({ message: "Boarding not found" });

        // If a landlord is making this request, ensure they only delete their own listing.
        if (requesterRole === 'landlord') {
            if (!requesterId) {
                return res.status(400).json({ message: "requesterId is required for landlord delete" });
            }
            if (String(boarding.landlordId) !== String(requesterId)) {
                return res.status(403).json({ message: "You can only delete your own listings" });
            }
        }

        await boarding.deleteOne();
        return res.status(200).json({ message: "Boarding deleted successfully" });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Failed to delete boarding" });
    }
};

// POST book a boarding (full booking with payment)
const bookBoarding = async (req, res) => {
    const { id } = req.params;
    const { clientDetails, paymentDetails } = req.body;

    if (!clientDetails || !clientDetails.name || !clientDetails.email || !paymentDetails) {
        return res.status(400).json({ message: "Client details and payment details are required" });
    }

    try {
        // Update boarding status to 'booked' to hide from listings
        const boarding = await Boarding.findByIdAndUpdate(
            id,
            { status: 'booked' },
            { new: true }
        );

        if (!boarding) {
            return res.status(404).json({ message: "Boarding not found" });
        }

        // Optionally: Store booking details in a separate Booking collection (if you create one)
        // For now, we're just marking the boarding as booked

        return res.status(200).json({
            message: "Booking completed successfully!",
            boarding,
            bookingDetails: {
                clientName: clientDetails.name,
                clientEmail: clientDetails.email,
                timestamp: new Date().toISOString(),
            },
        });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Failed to complete booking" });
    }
};

module.exports = {
    getAllBoardings,
    getPublishedBoardings,
    getBoardingsByLandlord,
    getBoardingById,
    createBoarding,
    updateBoarding,
    updateBoardingStatus,
    deleteBoarding,
    bookBoarding,
};
