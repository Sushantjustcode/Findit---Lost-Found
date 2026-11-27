const userService = require('../services/user.service');

const createUser = async (req, res, next) => {
    try {
        const user = await userService.createUser(req.body);
        res.status(201).json({
            message: 'User created successfully',
            data: user,
        });
    } catch (error) {
        next(error);
    }
};

const getAllUsers = async (req, res, next) => {
    try {
        const result = await userService.getAllUsers(req.query);
        res.status(200).json({
            message: 'Users fetched successfully',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

const getUserById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const user = await userService.getUserById(id);
        res.status(200).json({
            message: 'User fetched successfully',
            data: user,
        });
    } catch (error) {
        next(error);
    }
};

const updateUser = async (req, res, next) => {
    try {
        const { id } = req.params;
        const user = await userService.updateUser(id, req.body);
        res.status(200).json({
            message: 'User updated successfully',
            data: user,
        });
    } catch (error) {
        next(error);
    }
};

const softDeleteUser = async (req, res, next) => {
    try {
        const { id } = req.params;
        const user = await userService.softDeleteUser(id);
        res.status(200).json({
            message: 'User soft deleted successfully',
            data: user,
        });
    } catch (error) {
        next(error);
    }
};

const hardDeleteUser = async (req, res, next) => {
    try {
        const { id } = req.params;
        const result = await userService.hardDeleteUser(id);
        res.status(200).json({
            message: 'User permanently deleted successfully',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createUser,
    getAllUsers,
    getUserById,
    updateUser,
    softDeleteUser,
    hardDeleteUser,
};
