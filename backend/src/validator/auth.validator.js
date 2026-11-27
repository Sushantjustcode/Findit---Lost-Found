const Joi = require('joi');
const {
    USER_ROLES,
    ACCOUNT_STATUSES,
    REPORT_TYPES,
    REPORT_STATUSES,
    CLAIM_STATUSES,
    STATUS,
} = require('../models/constants');

const signupSchema = Joi.object({
    name: Joi.string().trim().min(2).required().messages({
        'string.empty': 'Name is required',
        'string.min': 'Name must be at least 2 characters long',
        'any.required': 'Name is required',
    }),
    email: Joi.string().trim().email().required().messages({
        'string.email': 'Please enter a valid email address',
        'any.required': 'Email is required',
    }),
    password: Joi.string().min(6).required().messages({
        'string.min': 'Password must be at least 6 characters long',
        'any.required': 'Password is required',
    }),
    confirmPassword: Joi.string().valid(Joi.ref('password')).required().messages({
        'any.only': 'Passwords do not match',
        'any.required': 'Confirm password is required',
    }),
    phoneNumber: Joi.string().trim().pattern(/^\+?[\d\s\-()]{10,20}$/).optional().allow('', null).messages({
        'string.pattern.base': 'Phone number must be at least 10 digits',
    }),
}).required();

const loginSchema = Joi.object({
    email: Joi.string().trim().email().required().messages({
        'string.email': 'Please enter a valid email address',
        'any.required': 'Email is required',
    }),
    password: Joi.string().required().messages({
        'any.required': 'Password is required',
    }),
}).required();

const userCreateSchema = Joi.object({
    name: Joi.string().trim().min(2).required().messages({
        'string.empty': 'Name is required',
        'string.min': 'Name must be at least 2 characters long',
        'any.required': 'Name is required',
    }),
    email: Joi.string().trim().email().required().messages({
        'string.email': 'Please enter a valid email address',
        'any.required': 'Email is required',
    }),
    password: Joi.string().min(6).required().messages({
        'string.min': 'Password must be at least 6 characters long',
        'any.required': 'Password is required',
    }),
    phoneNumber: Joi.string().trim().pattern(/^\+?[\d\s\-()]{10,20}$/).optional().allow('', null).messages({
        'string.pattern.base': 'Phone number must be at least 10 digits',
    }),
    role: Joi.string().valid(...USER_ROLES).default('USER').messages({
        'any.only': `Role must be one of: ${USER_ROLES.join(', ')}`,
    }),
    accountStatus: Joi.string().valid(...ACCOUNT_STATUSES).default('ACTIVE'),
    status: Joi.string().valid(...STATUS).default('ACTIVE'),
}).required();

const userUpdateSchema = Joi.object({
    name: Joi.string().trim().min(2).optional().messages({
        'string.min': 'Name must be at least 2 characters long',
    }),
    email: Joi.string().trim().email().optional().messages({
        'string.email': 'Please enter a valid email address',
    }),
    password: Joi.string().min(6).optional().messages({
        'string.min': 'Password must be at least 6 characters long',
    }),
    phoneNumber: Joi.string().trim().pattern(/^\+?[\d\s\-()]{10,20}$/).optional().allow('', null).messages({
        'string.pattern.base': 'Phone number must be at least 10 digits',
    }),
    role: Joi.string().valid(...USER_ROLES).optional().messages({
        'any.only': `Role must be one of: ${USER_ROLES.join(', ')}`,
    }),
    accountStatus: Joi.string().valid(...ACCOUNT_STATUSES).optional(),
    status: Joi.string().valid(...STATUS).optional(),
}).min(1);

const itemReportSchema = Joi.object({
    reporterId: Joi.string().trim().pattern(/^[0-9a-fA-F]{24}$/).required().messages({
        'string.pattern.base': 'Reporter ID must be a valid Mongo ObjectId',
        'any.required': 'Reporter ID is required',
    }),
    categoryId: Joi.string().trim().pattern(/^[0-9a-fA-F]{24}$/).allow(null, '').optional().messages({
        'string.pattern.base': 'Category ID must be a valid Mongo ObjectId',
    }),
    reportType: Joi.string()
        .valid(...REPORT_TYPES)
        .required()
        .messages({
            'any.only': 'Report type must be LOST or FOUND',
            'any.required': 'Valid report type is required',
        }),
    title: Joi.string().trim().min(2).required().messages({
        'string.empty': 'Title is required',
        'string.min': 'Title must be at least 2 characters long',
        'any.required': 'Title is required',
    }),
    description: Joi.string().trim().allow('').optional(),
    images: Joi.array().items(
        Joi.object({
            url: Joi.string().trim().required().messages({
                'any.required': 'Image URL or data is required',
            }),
            storageKey: Joi.string().trim().allow(null, '').optional(),
            contentType: Joi.string().trim().allow(null, '').optional(),
        })
    ).default([]),
    location: Joi.object({
        googleMapsUrl: Joi.string().trim().uri().allow(null, '').optional(),
        description: Joi.string().trim().allow(null, '').optional(),
    }).optional(),
    onFindPrize: Joi.string()
        .trim()
        .when('reportType', {
            is: 'LOST',
            then: Joi.required().messages({
                'any.required': 'Set a prize for the lost item',
                'string.empty': 'Prize cannot be empty for a lost item'
            }),
            otherwise: Joi.forbidden().messages({
                'any.unknown': 'Prize can only be set when the report type is LOST'
            })
        }),
    eventDate: Joi.date().iso().allow(null).optional(),
    reportStatus: Joi.string()
        .valid(...REPORT_STATUSES)
        .default('OPEN')
        .messages({
            'any.only': 'Report status is invalid',
        }),
    claimStatus: Joi.string()
        .valid(...CLAIM_STATUSES)
        .default('PENDING')
        .messages({
            'any.only': 'Claim status is invalid',
        }),
    resolvedAt: Joi.date().iso().allow(null).optional(),
    status: Joi.string().valid(...STATUS).default('ACTIVE').optional(),
    isDeleted: Joi.boolean().default(false),
    deletedAt: Joi.date().iso().allow(null).optional(),
}).required();

const itemReportUpdateSchema = Joi.object({
    reportType: Joi.string()
        .valid(...REPORT_TYPES)
        .optional()
        .messages({
            'any.only': 'Report type must be LOST or FOUND',
        }),
    title: Joi.string().trim().min(2).optional().messages({
        'string.min': 'Title must be at least 2 characters long',
    }),
    description: Joi.string().trim().allow('').optional(),
    categoryId: Joi.string().trim().pattern(/^[0-9a-fA-F]{24}$/).allow(null, '').optional(),
    images: Joi.array().items(
        Joi.object({
            url: Joi.string().trim().required(),
            storageKey: Joi.string().trim().allow(null, '').optional(),
            contentType: Joi.string().trim().allow(null, '').optional(),
        })
    ).optional(),
    location: Joi.object({
        googleMapsUrl: Joi.string().trim().uri().allow(null, '').optional(),
        description: Joi.string().trim().allow(null, '').optional(),
    }).optional(),
    onFindPrize: Joi.alternatives().try(
        Joi.number().min(0),
        Joi.string().trim().allow('', null)
    ).optional(),
    eventDate: Joi.alternatives().try(Joi.date().iso(), Joi.string().trim()).allow(null, '').optional(),
    reportStatus: Joi.string()
        .valid(...REPORT_STATUSES)
        .optional()
        .messages({
            'any.only': 'Report status is invalid',
        }),
    claimStatus: Joi.string()
        .valid(...CLAIM_STATUSES)
        .optional()
        .messages({
            'any.only': 'Claim status is invalid',
        }),
    resolvedAt: Joi.date().iso().allow(null).optional(),
    status: Joi.string().valid(...STATUS).optional(),
}).min(1);

const categoryCreateSchema = Joi.object({
    name: Joi.string().trim().min(2).max(60).required().messages({
        'string.empty': 'Category name is required',
        'string.min': 'Category name must be at least 2 characters long',
        'string.max': 'Category name cannot exceed 60 characters',
        'any.required': 'Category name is required',
    }),
    slug: Joi.string().trim().lowercase().pattern(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional().messages({
        'string.pattern.base': 'Slug must be lowercase alphanumeric with hyphens (e.g. electronics-gadgets)',
    }),
    description: Joi.string().trim().max(300).allow('', null).optional(),
    icon: Joi.string().trim().max(100).allow('', null).optional(),
    isActive: Joi.boolean().default(true),
    status: Joi.string().valid(...STATUS).default('ACTIVE').optional(),
    createdBy: Joi.string().trim().pattern(/^[0-9a-fA-F]{24}$/).allow(null, '').optional(),
}).required();

module.exports = {
    signupSchema,
    loginSchema,
    userCreateSchema,
    userUpdateSchema,
    itemReportSchema,
    itemReportUpdateSchema,
    categoryCreateSchema,
};
