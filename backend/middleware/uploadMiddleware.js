const path = require('path');
const multer = require('multer');

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: (_req, file, cb) => {
    const cleanName = file.originalname.replace(/\s+/g, '-');
    cb(null, `${Date.now()}-${cleanName}`);
  },
});

const fileFilter = (_req, file, cb) => {
  const allowedExtensions = /pdf|doc|docx|jpg|jpeg|png|webp/;
  const ext = path.extname(file.originalname).toLowerCase();

  if (!allowedExtensions.test(ext)) {
    cb(new Error('Unsupported file type'));
    return;
  }

  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});

module.exports = upload;
