const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const BoardingController = require('../Controlles/BoardingControllers');

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer disk storage config
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, unique + path.extname(file.originalname));
    },
});

const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Only image files are allowed'), false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB per file
});

// Routes
router.get('/', BoardingController.getAllBoardings);
router.get('/published', BoardingController.getPublishedBoardings);
router.get('/landlord/:landlordId', BoardingController.getBoardingsByLandlord);
router.post('/book/:id', BoardingController.bookBoarding);
router.get('/:id', BoardingController.getBoardingById);
router.post('/', upload.array('photos', 5), BoardingController.createBoarding);
router.put('/:id', upload.array('photos', 5), BoardingController.updateBoarding);
router.put('/:id/status', BoardingController.updateBoardingStatus);
router.delete('/:id', BoardingController.deleteBoarding);

module.exports = router;
