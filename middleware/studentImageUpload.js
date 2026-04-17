const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const multer = require('multer');

const UPLOAD_SUBDIR = 'uploads';
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

const ALLOWED_MIME = new Set([
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
]);

function imageFileFilter(req, file, cb) {
    if (ALLOWED_MIME.has(file.mimetype)) {
        return cb(null, true);
    }
    const err = new Error(
        'Only image files are allowed (JPEG, PNG, GIF, WebP).',
    );
    err.statusCode = 400;
    cb(err);
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = path.join(__dirname, '..', UPLOAD_SUBDIR);
        fs.mkdirSync(dir, { recursive: true });
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        const safeExt =
            ext && ext.length <= 8 && /^\.[a-z0-9]+$/i.test(ext)
                ? ext
                : '.bin';
        cb(null, `${crypto.randomUUID()}${safeExt}`);
    },
});

const upload = multer({
    storage,
    limits: { fileSize: MAX_FILE_SIZE, files: 1 },
    fileFilter: imageFileFilter,
});

const uploadStudentFile = upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'file', maxCount: 1 },
    { name: 'photo', maxCount: 1 },
    { name: 'picture', maxCount: 1 },
]);

module.exports = {
    uploadStudentFile,
    UPLOAD_SUBDIR,
    MAX_FILE_SIZE,
};
