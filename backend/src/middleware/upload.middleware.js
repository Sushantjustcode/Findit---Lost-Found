const multer = require('multer');

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Only image files are allowed'), false);
    }
};

const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 5,
    },
    fileFilter,
});


const processImagesToMongo = (req, res, next) => {
    try {
        const files = req.files || (req.file ? [req.file] : []);

        const mongoImages = files.map((file) => ({
            url: `data:${file.mimetype};base64,${file.buffer.toString('base64')}`,
            storageKey: 'mongo-embedded',
            contentType: file.mimetype,
        }));

        if (mongoImages.length > 0) {
            req.uploadedImages = mongoImages;

            let existingImages = [];
            if (req.body.images) {
                if (typeof req.body.images === 'string') {
                    try {
                        existingImages = JSON.parse(req.body.images);
                    } catch {
                        existingImages = [{ url: req.body.images }];
                    }
                } else if (Array.isArray(req.body.images)) {
                    existingImages = req.body.images;
                }
            }

            req.body.images = [...existingImages, ...mongoImages];
        }


        if (typeof req.body.location === 'string') {
            try {
                req.body.location = JSON.parse(req.body.location);
            } catch (e) {
                req.body.location = { description: req.body.location };
            }
        }
        next();
    } catch (err) {
        next(err);
    }
};

module.exports = {
    uploadImages: upload.array('images', 5),
    uploadSingleImage: upload.single('image'),
    processImagesToMongo,
};
