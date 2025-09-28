const express = require('express');
const router = express.Router();
const {
  getDocumentsByWorkspace,
  createDocument,
  updateDocument,
  deleteDocument,
  shareDocument,
  getDocumentById,
} = require('../controllers/documentController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/').post(createDocument);
router.route('/workspace/:workspaceId').get(getDocumentsByWorkspace);
router.route('/:id').get(getDocumentById).put(updateDocument).delete(deleteDocument);
router.route('/:id/share').post(shareDocument);
router.route('/:id')
  .get(protect, getDocumentById)

module.exports = router;