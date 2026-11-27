const { signupUser, loginUser, sendVerificationOtp, verifyOtp } = require('../services/auth.service');

const signup = async (req, res, next) => {
    try {
        const result = await signupUser(req.body);
        res.status(201).json({
            message: 'User signed up successfully',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

const login = async (req, res, next) => {
    try {
        const result = await loginUser(req.body);
        res.status(200).json({
            message: 'Login successful',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

const sendOtp = async (req, res, next) => {
    try {
        const result = await sendVerificationOtp(req.user.id);
        res.status(200).json({
            message: result.message || 'OTP sent successfully',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

const verifyEmailOtp = async (req, res, next) => {
    try {
        const { otp } = req.body;
        const result = await verifyOtp(req.user.id, otp);
        res.status(200).json({
            message: result.message || 'Email verified successfully',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    signup,
    login,
    sendOtp,
    verifyEmailOtp,
};
