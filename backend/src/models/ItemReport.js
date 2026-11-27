const mongoose = require("mongoose");
const { REPORT_TYPES, REPORT_STATUSES, CLAIM_STATUSES, STATUS } = require("./constants");

const itemReportSchema = new mongoose.Schema(
    {
        reporterId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
        },

        categoryId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "category",
        },

        reportType: {
            type: String,
            enum: REPORT_TYPES,
        },

        title: {
            type: String,
        },

        description: {
            type: String,
        },

        images: {
            type: [
                {
                    url: {
                        type: String,
                        required: true
                    },
                    storageKey: {
                        type: String,
                        default: null
                    },
                    contentType: {
                        type: String,
                        default: null
                    }
                }
            ],
            default: [],
        },

        location: {  // use latti longi
            googleMapsUrl: {
                type: String,
                default: null
            },
            description: {
                type: String,
                default: null
            }
        },
        onFindPrize:{
            type:Number,
            default:null
        },

        eventDate: {
            type: String,
            default: null
        },

        reportStatus: {
            type: String,
            enum: REPORT_STATUSES,
            default: "OPEN"
        },

        claimStatus:{
            type:String,
            enum:CLAIM_STATUSES,
            default:"PENDING"
        },

        resolvedAt: {
            type: Date,
            default: null
        },
        status: {
            type: String,
            enum: STATUS,
            default: "ACTIVE"
        },
        isDeleted: {
            type: Boolean,
            default: false
        },
        deletedAt: {
            type: Date,
            default: null
        }
    },

    {
        timestamps: true
    }
);

module.exports = mongoose.model("ItemReport", itemReportSchema);
