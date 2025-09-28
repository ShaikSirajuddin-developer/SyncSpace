const path = require('path');
const express = require('express');
const multer = require('multer');
const { protect } = require('../middleware/authMiddleware');
const { getFilesByWorkspace, uploadFile, deleteFile } = require('../controllers/fileController');

const router = express.Router();

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, 'uploads/');
  },
  filename(req, file, cb) {
    cb(null, `file-${Date.now()}${path.extname(file.originalname)}`);
  },
});

const upload = multer({ storage });

router.route('/:workspaceId').get(protect, getFilesByWorkspace);
router.route('/upload').post(protect, upload.single('file'), uploadFile);
router.route('/:id').delete(protect, deleteFile);

module.exports = router;