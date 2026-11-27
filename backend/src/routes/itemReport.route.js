const express = require('express');
const router = express.Router();

const { lost, updateLost, getLostReports } = require('../controllers/itemReportControllers/lost.controller');
const { found, updateFound, getFoundReports } = require('../controllers/itemReportControllers/found.controller');
const {
    getAllReports,
    getReportById,
    softDeleteReport,
    hardDeleteReport,
} = require('../controllers/itemReportControllers/itemReportAnalytics.controller');
const { uploadImages, processImagesToMongo } = require('../middleware/upload.middleware');


router.get('/', getAllReports);
router.get('/lost', getLostReports);
router.get('/found', getFoundReports);
router.get('/:id', getReportById);


router.post('/lost', uploadImages, processImagesToMongo, lost);
router.post('/found', uploadImages, processImagesToMongo, found);


router.put('/lost/:id', uploadImages, processImagesToMongo, updateLost);
router.put('/found/:id', uploadImages, processImagesToMongo, updateFound);


router.delete('/sdelete/:id', softDeleteReport);
router.delete('/hdelete/:id', hardDeleteReport);

module.exports = router;
