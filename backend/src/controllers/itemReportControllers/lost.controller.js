const {
    lostItemReport,
    updateItemReport,
    getAllItemReports,
} = require('../../services/itemReport.service');

const lost = async (req, res, next) => {
    try {
        const payload = {
            ...req.body,
            reporterId: req.body.reporterId || req.user?.id,
        };

        const result = await lostItemReport(payload);
        res.status(201).json({
            message: 'Lost item report created successfully',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

const updateLost = async (req, res, next) => {
    try {
        const { id } = req.params;
        const result = await updateItemReport(id, req.body, 'LOST');
        res.status(200).json({
            message: 'Lost item report updated successfully',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

const getLostReports = async (req, res, next) => {
    try {
        const result = await getAllItemReports({
            ...req.query,
            reportType: 'LOST',
        });
        res.status(200).json({
            message: 'Lost item reports fetched successfully',
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    lost,
    updateLost,
    getLostReports,
};
