const express = require('express');
const { postEvent } = require('../controllers/eventController');

const router = express.Router();

// Endpoint for sending business events
router.post('/', postEvent);

module.exports = router;
