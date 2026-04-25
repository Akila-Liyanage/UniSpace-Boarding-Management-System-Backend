const express = require('express');
const router = express.Router();
const { getNotificationsForUser } = require('../Controlles/NotificationHelpers');

router.get('/', getNotificationsForUser);

module.exports = router;
