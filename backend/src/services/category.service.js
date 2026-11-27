const Category = require('../models/category');
const { categoryCreateSchema } = require('../validator/auth.validator');

const slugify = (text) =>
    text
        .toString()
        .toLowerCase()
        .trim()
        .replace(/[\s\W-]+/g, '-')
        .replace(/^-+|-+$/g, '');

const createCategory = async (data) => {
    const { error, value } = categoryCreateSchema.validate(data, {
        abortEarly: true,
        stripUnknown: true,
    });

    if (error) {
        const validationError = new Error(error.details[0].message.replace(/"/g, ''));
        validationError.status = 400;
        throw validationError;
    }

    const name = value.name.trim();
    const slug = value.slug || slugify(name);

    // Check for existing category with same name or slug
    const existingCategory = await Category.findOne({
        $or: [
            { name: new RegExp(`^${name}$`, 'i') },
            { slug },
        ],
    });

    if (existingCategory) {
        const conflictError = new Error('Category with this name or slug already exists');
        conflictError.status = 409;
        throw conflictError;
    }

    const category = await Category.create({
        ...value,
        name,
        slug,
        status: value.status || 'ACTIVE',
        isActive: value.isActive !== undefined ? value.isActive : true,
    });

    return category;
};

const getAllCategories = async (query = {}) => {
    const filter = {};
    if (query.isActive !== undefined) {
        filter.isActive = query.isActive === 'true' || query.isActive === true;
    }
    return Category.find(filter).sort({ name: 1 });
};

module.exports = {
    createCategory,
    getAllCategories,
};
