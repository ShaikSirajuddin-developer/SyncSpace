const express = require('express');
const router = express.Router();
const { getMessagesByWorkspace, sendMessage } = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/:workspaceId').get(getMessagesByWorkspace);
router.route('/').post(sendMessage);

module.exports = router;