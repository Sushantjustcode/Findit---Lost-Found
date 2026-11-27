    const bcrypt = require('bcrypt');
const User = require('../models/user');
const { userCreateSchema, userUpdateSchema } = require('../validator/auth.validator');
const { sanitizeUser } = require('./auth.service');

const createUser = async (data) => {
    const { error, value } = userCreateSchema.validate(data, {
        abortEarly: true,
        stripUnknown: true,
    });

    if (error) {
        const validationError = new Error(error.details[0].message.replace(/"/g, ''));
        validationError.status = 400;
        throw validationError;
    }

    const { name, email, password, phoneNumber, role, accountStatus, status } = value;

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
        role: role || 'USER',
        accountStatus: accountStatus || 'ACTIVE',
        status: status || 'ACTIVE',
        isDeleted: false,
    });

    return sanitizeUser(user);
};

const getAllUsers = async (query = {}) => {
    const { page = 1, limit = 10, search, status, role, isDeleted } = query;

    const filter = {};
    if (isDeleted !== undefined) {
        filter.isDeleted = isDeleted === 'true' || isDeleted === true;
    } else {
        filter.isDeleted = { $ne: true };
    }

    if (status) {
        filter.status = status;
    }
    if (role) {
        filter.role = role;
    }
    if (search) {
        filter.$or = [
            { name: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } },
        ];
    }

    const parsedLimit = Math.max(1, Number(limit) || 10);
    const parsedPage = Math.max(1, Number(page) || 1);
    const skip = (parsedPage - 1) * parsedLimit;

    const [users, total] = await Promise.all([
        User.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parsedLimit),
        User.countDocuments(filter),
    ]);

    return {
        users: users.map(sanitizeUser),
        pagination: {
            total,
            page: parsedPage,
            limit: parsedLimit,
            totalPages: Math.ceil(total / parsedLimit),
        },
    };
};

const getUserById = async (id) => {
    if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
        const error = new Error('Invalid user ID format');
        error.status = 400;
        throw error;
    }

    const user = await User.findOne({ _id: id, isDeleted: { $ne: true } });
    if (!user) {
        const error = new Error('User not found');
        error.status = 404;
        throw error;
    }

    return sanitizeUser(user);
};

const updateUser = async (id, data) => {
    if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
        const error = new Error('Invalid user ID format');
        error.status = 400;
        throw error;
    }

    const { error, value } = userUpdateSchema.validate(data, {
        abortEarly: true,
        stripUnknown: true,
    });

    if (error) {
        const validationError = new Error(error.details[0].message.replace(/"/g, ''));
        validationError.status = 400;
        throw validationError;
    }

    const existingUser = await User.findOne({ _id: id, isDeleted: { $ne: true } });
    if (!existingUser) {
        const notFoundError = new Error('User not found');
        notFoundError.status = 404;
        throw notFoundError;
    }

    if (value.email && value.email.toLowerCase() !== existingUser.email) {
        const emailTaken = await User.findOne({
            email: value.email.toLowerCase(),
            _id: { $ne: id },
        });
        if (emailTaken) {
            const conflictError = new Error('Email is already taken by another user');
            conflictError.status = 409;
            throw conflictError;
        }
        value.email = value.email.toLowerCase();
    }

    if (value.password) {
        value.passwordHash = await bcrypt.hash(value.password, 10);
        delete value.password;
    }

    const updatedUser = await User.findByIdAndUpdate(
        id,
        { $set: value },
        { returnDocument: 'after', runValidators: true }
    );

    return sanitizeUser(updatedUser);
};

const softDeleteUser = async (id) => {
    if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
        const error = new Error('Invalid user ID format');
        error.status = 400;
        throw error;
    }

    const user = await User.findOne({ _id: id, isDeleted: { $ne: true } });
    if (!user) {
        const error = new Error('User not found or already deleted');
        error.status = 404;
        throw error;
    }

    const softDeleted = await User.findByIdAndUpdate(
        id,
        {
            $set: {
                isDeleted: true,
                deletedAt: new Date(),
                status: 'INACTIVE',
            },
        },
        { returnDocument: 'after' }
    );

    return sanitizeUser(softDeleted);
};

const hardDeleteUser = async (id) => {
    if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
        const error = new Error('Invalid user ID format');
        error.status = 400;
        throw error;
    }

    const user = await User.findById(id);
    if (!user) {
        const error = new Error('User not found');
        error.status = 404;
        throw error;
    }

    await User.findByIdAndDelete(id);
    return { id, message: 'User permanently deleted' };
};

module.exports = {
    createUser,
    getAllUsers,
    getUserById,
    updateUser,
    softDeleteUser,
    hardDeleteUser,
};
