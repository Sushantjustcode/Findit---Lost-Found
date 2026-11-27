const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const User = require('../models/user');
const { signupSchema, loginSchema } = require('../validator/auth.validator');
const sendEmail = require('../utils/sendEmail');

const sanitizeUser = (user) => {
    const safeUser = user.toObject ? user.toObject() : { ...user };
    delete safeUser.passwordHash;
    delete safeUser.otp;
    delete safeUser.otpExpiresAt;
    delete safeUser.__v;
    return safeUser;
};

const signupUser = async (data) => {
    const { error, value } = signupSchema.validate(data, {
        abortEarly: true,
        stripUnknown: true,
    });

    if (error) {
        const validationError = new Error(error.details[0].message.replace(/"/g, ''));
        validationError.status = 400;
        throw validationError;
    }

    const { name, email, password, phoneNumber } = value;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
        const userError = new Error('Email already registered');
        userError.status = 409;
        throw userError;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
        name,
        email: email.toLowerCase(),
        phoneNumber,
        passwordHash,
        role: 'USER',
        accountStatus: 'ACTIVE',
        status: 'ACTIVE',
        isDeleted: false,
    });

    const token = jwt.sign(
        {
            id: user._id,
            email: user.email,
            role: user.role,
        },
        process.env.JWT_SECRET || 'lostandfoundsecret',
        { expiresIn: '1d' }
    );

    return {
        user: sanitizeUser(user),
        token,
    };
};

const loginUser = async (data) => {
    const { error, value } = loginSchema.validate(data, {
        abortEarly: true,
        stripUnknown: true,
    });

    if (error) {
        const validationError = new Error(error.details[0].message.replace(/"/g, ''));
        validationError.status = 400;
        throw validationError;
    }

    const { email, password } = value;

    const user = await User.findOne({ email: email.toLowerCase(), isDeleted: { $ne: true } });
    if (!user) {
        const authError = new Error('Invalid email or password');
        authError.status = 401;
        throw authError;
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
        const authError = new Error('Invalid email or password');
        authError.status = 401;
        throw authError;
    }

    const token = jwt.sign(
        {
            id: user._id,
            email: user.email,
            role: user.role,
        },
        process.env.JWT_SECRET || 'lostandfoundsecret',
        { expiresIn: '1d' }
    );

    return {
        user: sanitizeUser(user),
        token,
    };
};

const sendVerificationOtp = async (userId) => {
    const user = await User.findById(userId);
    if (!user || user.isDeleted) {
        const error = new Error('User not found');
        error.status = 404;
        throw error;
    }

    if (user.emailVerifiedAt) {
        return {
            alreadyVerified: true,
            message: 'Email is already verified',
        };
    }

    // Generate 6-digit numeric OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    user.otp = otp;
    user.otpExpiresAt = otpExpiresAt;
    await user.save();

    // Send email using Nodemailer
    await sendEmail({
        to: user.email,
        subject: 'FindIt - Verify Your Email OTP',
        text: `Hello ${user.name},\n\nYour one-time verification code is: ${otp}\n\nThis OTP will expire in 10 minutes.\n\nThank you,\nFindIt Team`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff;">
                <h2 style="color: #164E63; margin-top: 0;">Email Verification</h2>
                <p style="color: #334155; font-size: 14px;">Hello <strong>${user.name}</strong>,</p>
                <p style="color: #334155; font-size: 14px;">Please use the following 6-digit verification code to verify your email address on FindIt:</p>
                <div style="text-align: center; margin: 24px 0;">
                    <span style="display: inline-block; font-size: 32px; font-weight: bold; letter-spacing: 6px; color: #0D9488; background: #f0fdfa; padding: 12px 24px; border-radius: 8px; border: 1px dashed #0D9488;">
                        ${otp}
                    </span>
                </div>
                <p style="color: #64748b; font-size: 12px;">This code will expire in 10 minutes.</p>
                <p style="color: #64748b; font-size: 12px; margin-bottom: 0;">If you didn't request this code, you can safely ignore this email.</p>
            </div>
        `,
    });

    return {
        message: `Verification code sent to ${user.email}`,
    };
};

const verifyOtp = async (userId, submittedOtp) => {
    if (!submittedOtp || !submittedOtp.trim()) {
        const error = new Error('OTP is required');
        error.status = 400;
        throw error;
    }

    const user = await User.findById(userId);
    if (!user || user.isDeleted) {
        const error = new Error('User not found');
        error.status = 404;
        throw error;
    }

    if (!user.otp || !user.otpExpiresAt) {
        const error = new Error('No OTP request found. Please request a new code.');
        error.status = 400;
        throw error;
    }

    if (new Date() > user.otpExpiresAt) {
        user.otp = null;
        user.otpExpiresAt = null;
        await user.save();
        const error = new Error('OTP has expired. Please request a new one.');
        error.status = 400;
        throw error;
    }

    if (user.otp !== submittedOtp.trim()) {
        const error = new Error('Invalid verification code');
        error.status = 400;
        throw error;
    }

    user.emailVerifiedAt = new Date();
    user.otp = null;
    user.otpExpiresAt = null;
    await user.save();

    return {
        user: sanitizeUser(user),
        message: 'Email verified successfully!',
    };
};

module.exports = {
    sanitizeUser,
    signupUser,
    loginUser,
    sendVerificationOtp,
    verifyOtp,
};
