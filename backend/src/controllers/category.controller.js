const categoryService = require('../services/category.service');

const addCategory = async (req, res, next) => {
    try {
        const payload = {
            ...req.body,
            createdBy: req.body.createdBy || req.user?.id,
        };

        const category = await categoryService.createCategory(payload);
        res.status(201).json({
            message: 'Category created successfully',
            data: category,
        });
    } catch (error) {
        next(error);
    }
};

const getAllCategories = async (req, res, next) => {
    try {
        const categories = await categoryService.getAllCategories(req.query);
        res.status(200).json({
            message: 'Categories fetched successfully',
            data: categories,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    addCategory,
    getAllCategories,
};
