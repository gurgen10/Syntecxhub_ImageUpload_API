const path = require('path');
const express = require('express');
const router = express.Router();
const multer = require('multer');
const Student = require('../models/student');
const {
    uploadStudentFile,
    UPLOAD_SUBDIR,
} = require('../middleware/studentImageUpload');

function getUploadedFile(req) {
    if (!req.files) return undefined;
    for (const key of ['image', 'file', 'photo', 'picture']) {
        const f = req.files[key]?.[0];
        if (f) return f;
    }
    return undefined;
}

function publicBaseUrl(req) {
    const fromEnv = process.env.PUBLIC_BASE_URL;
    if (fromEnv) {
        return fromEnv.replace(/\/$/, '');
    }
    return `${req.protocol}://${req.get('host')}`;
}

function buildImageMetadata(req, file) {
    const relPath = path.join(UPLOAD_SUBDIR, file.filename).replace(/\\/g, '/');
    const urlPath = `/${relPath}`.replace(/\\/g, '/');
    const fullUrl = `${publicBaseUrl(req)}${urlPath}`;
    return {
        originalName: file.originalname,
        filename: file.filename,
        path: relPath,
        url: fullUrl,
        mimetype: file.mimetype,
        size: file.size,
    };
}

function handleUploadError(err, req, res, next) {
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_UNEXPECTED_FILE') {
            return res.status(400).json({
                message:
                    'Unexpected file field name. Use one of: image, file, photo, picture.',
            });
        }
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                message: 'File too large (max 5 MB).',
                code: err.code,
            });
        }
        return res.status(400).json({ message: err.message, code: err.code });
    }
    if (err && err.statusCode === 400) {
        return res.status(400).json({ message: err.message });
    }
    next(err);
}

router.post(
    '/create',
    (req, res, next) => {
        uploadStudentFile(req, res, (err) => {
            if (err) return handleUploadError(err, req, res, next);
            next();
        });
    },
    async (req, res) => {
        try {
            const uploaded = getUploadedFile(req);
            const { name, age, email, phone, address } = req.body;

            const payload = { name, age, email, phone, address };
            if (uploaded) {
                payload.image = buildImageMetadata(req, uploaded);
            }

            const student = new Student(payload);
            await student.save();
            res.status(201).json({
                message: 'Student created successfully',
                student,
            });
        } catch (error) {
            res.status(500).json({
                message: 'Failed to create student',
                error: error.message,
            });
        }
    },
);

/** Returns student JSON including stored image URL (same as `image.url`). */
router.get('/:id', async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);
        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }
        res.json(student);
    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid student id' });
        }
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
