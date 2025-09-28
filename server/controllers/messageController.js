import asyncHandler from 'express-async-handler';
import Message from '../models/messageModel.js';
import Workspace from '../models/Workspace.js';

// @desc    Get all messages for a workspace
// @route   GET /api/messages/:workspaceId
// @access  Private
const getMessagesByWorkspace = asyncHandler(async (req, res) => {
  const { workspaceId } = req.params;
  const workspace = await Workspace.findById(workspaceId);

  if (workspace && workspace.members.includes(req.user._id)) {
    const messages = await Message.find({ workspace: workspaceId })
      .populate('sender', 'name avatar')
      .sort({ createdAt: 'asc' });
    res.json(messages);
  } else {
    res.status(404);
    throw new Error('Workspace not found or user not a member');
  }
});

// @desc    Send a message
// @route   POST /api/messages
// @access  Private
const sendMessage = asyncHandler(async (req, res) => {
  const { content, workspaceId } = req.body;

  if (!content || !workspaceId) {
    res.status(400);
    throw new Error('Content and workspace ID are required');
  }

  const newMessage = {
    sender: req.user._id,
    content: content,
    workspace: workspaceId,
  };

  let message = await Message.create(newMessage);
  message = await message.populate('sender', 'name avatar');
  
  res.status(201).json(message);
});

export { getMessagesByWorkspace, sendMessage };