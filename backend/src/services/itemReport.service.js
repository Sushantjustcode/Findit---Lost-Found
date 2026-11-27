const ItemReport = require('../models/ItemReport');
const User = require('../models/user');
require('../models/category');
const { itemReportSchema, itemReportUpdateSchema } = require('../validator/auth.validator');
const sendEmail = require('../utils/sendEmail');

const sanitizeReport = (report) => {
    const safeReport = report.toObject ? report.toObject() : { ...report };
    delete safeReport.__v;
    return safeReport;
};


const createItemReport = async (data, forcedReportType) => {
    const reportData = {
        ...data,
        reportType: forcedReportType || data?.reportType,
    };

    const { error, value } = itemReportSchema.validate(reportData, {
        abortEarly: true,
        stripUnknown: true,
    });

    if (error) {
        const validationError = new Error(error.details[0].message.replace(/"/g, ''));
        validationError.status = 400;
        throw validationError;
    }

    const { title, description, eventDate, reportStatus } = value;


    const existingReport = await ItemReport.findOne({
        reportType: value.reportType,
        title,
        description: description || '',
        reportStatus: reportStatus || 'OPEN',
        isDeleted: { $ne: true },
    });

    if (existingReport) {
        const reportError = new Error('A similar report already exists, please search for it');
        reportError.status = 409;
        throw reportError;
    }

    const report = await ItemReport.create({
        ...value,
        status: value.status || 'ACTIVE',
        isDeleted: false,
    });

    // Send email notification to the reporter using Nodemailer
    try {
        let recipientEmail = null;
        if (value.reporterId) {
            const reporter = await User.findById(value.reporterId);
            if (reporter) {
                recipientEmail = reporter.email;
            }
        }

        if (recipientEmail) {
            const hasImages = report.images && report.images.length > 0;
              await sendEmail({
                to: recipientEmail,
                subject: `New ${report.reportType} Item Report Created: ${report.title}`,
                text: `Hello, your ${report.reportType} report for "${report.title}" was submitted successfully and saved in our database.`,
                html: `
                    <h2>${report.reportType} Report Submitted</h2>
                    <p><strong>Title:</strong> ${report.title}</p>
                    <p><strong>Status:</strong> ${report.reportStatus}</p>
                    <p><strong>Description:</strong> ${report.description || 'N/A'}</p>
                    <p><strong>Images Saved on MongoDB:</strong> ${hasImages ? report.images.length : 0}</p>
                `,
            });
        }
    } catch (emailErr) {
        console.error('Failed to send confirmation email:', emailErr.message);
    }

    return {
        report: sanitizeReport(report),
    };
};

const foundItemReport = async (data) => {
    return createItemReport(data, 'FOUND');
};

const lostItemReport = async (data) => {
    return createItemReport(data, 'LOST');
};

const getAllItemReports = async (query = {}) => {
    const {
        reportType,
        reportStatus,
        claimStatus,
        categoryId,
        search,
        isDeleted,
        page = 1,
        limit = 10,
    } = query;

    const filter = {};
    if (isDeleted !== undefined) {
        filter.isDeleted = isDeleted === 'true' || isDeleted === true;
    } else {
        filter.isDeleted = { $ne: true };
    }

    if (reportType) {
        filter.reportType = reportType.toUpperCase();
    }
    if (reportStatus) {
        filter.reportStatus = reportStatus.toUpperCase();
    }
    if (search) {
        filter.$or = [
            { title: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } },
        ];
    }

    const parsedLimit = Math.max(1, Number(limit) || 10);
    const parsedPage = Math.max(1, Number(page) || 1);
    const skip = (parsedPage - 1) * parsedLimit;

    const [reports, total] = await Promise.all([
        ItemReport.find(filter)
            .populate('categoryId', 'name slug icon')
            .populate('reporterId', 'name email phoneNumber')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parsedLimit),
        ItemReport.countDocuments(filter),
    ]);

    return {
        reports: reports.map(sanitizeReport),
        pagination: {
            total,
            page: parsedPage,
            limit: parsedLimit,
            totalPages: Math.ceil(total / parsedLimit),
        },
    };
};

const getItemReportById = async (id) => {
    if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
        const error = new Error('Invalid report ID format');
        error.status = 400;
        throw error;
    }

    const report = await ItemReport.findOne({
        _id: id,
        isDeleted: { $ne: true },
    })
        .populate('categoryId', 'name slug icon')
        .populate('reporterId', 'name email phoneNumber');

    if (!report) {
        const error = new Error('Item report not found');
        error.status = 404;
        throw error;
    }

    return {
        report: sanitizeReport(report),
    };
};


const updateItemReport = async (id, data, forcedType = null) => {
    if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
        const error = new Error('Invalid report ID format');
        error.status = 400;
        throw error;
    }

    const existingReport = await ItemReport.findOne({
        _id: id,
        isDeleted: { $ne: true },
    });

    if (!existingReport) {
        const error = new Error('Item report not found');
        error.status = 404;
        throw error;
    }

    const { error, value } = itemReportUpdateSchema.validate(data, {
        abortEarly: true,
        stripUnknown: true,
    });

    if (error) {
        const validationError = new Error(error.details[0].message.replace(/"/g, ''));
        validationError.status = 400;
        throw validationError;
    }

    const targetType = forcedType || value.reportType;

    // if it's FOUND it cannot be changed to LOST if it's LOST it cannot be changed to FOUND
    if (existingReport.reportType === 'FOUND' && targetType && targetType.toUpperCase() === 'LOST') {
        const typeError = new Error("Invalid status transition: A report of type 'FOUND' cannot be changed to 'LOST'");
        typeError.status = 400;
        throw typeError;
    }

    if (existingReport.reportType === 'LOST' && targetType && targetType.toUpperCase() === 'FOUND') {
        const typeError = new Error("Invalid status transition: A report of type 'LOST' cannot be changed to 'FOUND'");
        typeError.status = 400;
        throw typeError;
    }

    // Append new uploaded images if provided alongside existing images
    let updatedImages = existingReport.images;
    if (value.images && value.images.length > 0) {
        updatedImages = [...updatedImages, ...value.images];
    }

    const updatePayload = {
        ...value,
        images: updatedImages,
    };

    if (targetType) {
        updatePayload.reportType = targetType.toUpperCase();
    }

    const updated = await ItemReport.findByIdAndUpdate(
        id,
        { $set: updatePayload },
        { returnDocument: 'after', runValidators: true }
    );

    return {
        report: sanitizeReport(updated),
    };
};

const softDeleteItemReport = async (id) => {
    if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
        const error = new Error('Invalid report ID format');
        error.status = 400;
        throw error;
    }

    const existingReport = await ItemReport.findOne({
        _id: id,
        isDeleted: { $ne: true },
    });

    if (!existingReport) {
        const error = new Error('Item report not found or already deleted');
        error.status = 404;
        throw error;
    }

    const softDeleted = await ItemReport.findByIdAndUpdate(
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

    return {
        report: sanitizeReport(softDeleted),
    };
};

const hardDeleteItemReport = async (id) => {
    if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
        const error = new Error('Invalid report ID format');
        error.status = 400;
        throw error;
    }

    const report = await ItemReport.findById(id);
    if (!report) {
        const error = new Error('Item report not found');
        error.status = 404;
        throw error;
    }

    await ItemReport.findByIdAndDelete(id);
    return { id, message: 'Item report permanently deleted' };
};

module.exports = {
    createItemReport,
    foundItemReport,
    lostItemReport,
    getAllItemReports,
    getItemReportById,
    updateItemReport,
    softDeleteItemReport,
    hardDeleteItemReport,
};
