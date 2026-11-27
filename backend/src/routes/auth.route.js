const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { signup, login, sendOtp, verifyEmailOtp } = require('../controllers/auth.controller');

router.post('/signup', signup);
router.post('/login', login);
router.post('/send-otp', protect, sendOtp);
router.post('/verify-otp', protect, verifyEmailOtp);

module.exports = router;
