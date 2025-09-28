const express = require('express');
const router = express.Router();
const { createWorkspace, getWorkspaces } = require('../controllers/workspaceController');
const { getDocumentsByWorkspace } = require('../controllers/documentController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').post(protect, createWorkspace).get(protect, getWorkspaces);
router.route('/:workspaceId/documents').get(protect, getDocumentsByWorkspace);

module.exports = router;