const mongoose = require("mongoose");
const { ACCOUNT_STATUSES, USER_ROLES, STATUS } = require("./constants");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        phoneNumber: {
            type: String,
            default: null,
        },
        passwordHash: {
            type: String,
            required: true,
        },
        role: {
            type: String,
            enum: USER_ROLES,
            default: "USER",
        },
        accountStatus: {
            type: String,
            enum: ACCOUNT_STATUSES,
            default: "ACTIVE",
        },
        emailVerifiedAt: {
            type: Date,
            default: null,
        },
        otp: {
            type: String,
            default: null,
        },
        otpExpiresAt: {
            type: Date,
            default: null,
        },
        status:{
            type: String,
            enum: STATUS,
            default:"ACTIVE"
        },
        isDeleted: {
            type: Boolean,
            default: false,
        },
        deletedAt: {
            type: Date,
            default: null,
        },

    },
    { timestamps: true }
);

module.exports = mongoose.model("user", userSchema);
