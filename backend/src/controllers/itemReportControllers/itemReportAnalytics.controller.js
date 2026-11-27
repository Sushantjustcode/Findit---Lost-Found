const {
    getAllItemReports,
    getItemReportById,
    softDeleteItemReport,
    hardDeleteItemReport,
} = require('../../services/itemReport.service');

const getAllReports = async (req, res, next) => {
    try {
        const result = await getAllItemReports(req.query);
        res.status(200).json({
            message: 'Item reports fetched successfully',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

const getReportById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const result = await getItemReportById(id);
        res.status(200).json({
            message: 'Item report fetched successfully',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

const softDeleteReport = async (req, res, next) => {
    try {
        const { id } = req.params;
        const result = await softDeleteItemReport(id);
        res.status(200).json({
            message: 'Item report soft deleted successfully',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

const hardDeleteReport = async (req, res, next) => {
    try {
        const { id } = req.params;
        const result = await hardDeleteItemReport(id);
        res.status(200).json({
            message: 'Item report permanently deleted successfully',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAllReports,
    getReportById,
    softDeleteReport,
    hardDeleteReport,
};
