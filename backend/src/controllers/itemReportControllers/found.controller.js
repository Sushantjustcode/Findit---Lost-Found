const {
    foundItemReport,
    updateItemReport,
    getAllItemReports,
} = require('../../services/itemReport.service');

const found = async (req, res, next) => {
    try {
        const payload = {
            ...req.body,
            reporterId: req.body.reporterId || req.user?.id,
        };

        const result = await foundItemReport(payload);
        res.status(201).json({
            message: 'Found item report created successfully',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

const updateFound = async (req, res, next) => {
    try {
        const { id } = req.params;
        const result = await updateItemReport(id, req.body, 'FOUND');
        res.status(200).json({
            message: 'Found item report updated successfully',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

const getFoundReports = async (req, res, next) => {
    try {
        const result = await getAllItemReports({
            ...req.query,
            reportType: 'FOUND',
        });
        res.status(200).json({
            message: 'Found item reports fetched successfully',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    found,
    updateFound,
    getFoundReports,
};
