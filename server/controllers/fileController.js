const asyncHandler = require('express-async-handler');
const File = require('../models/fileModel');
const Workspace = require('../models/Workspace');
const fs = require('fs');
const path = require('path');

// @desc    Get all files for a workspace
// @route   GET /api/files/:workspaceId
// @access  Private
const getFilesByWorkspace = asyncHandler(async (req, res) => {
  const { workspaceId } = req.params;
  const workspace = await Workspace.findById(workspaceId);
  if (workspace && workspace.members.includes(req.user._id)) {
    const files = await File.find({ workspace: workspaceId }).populate('uploadedBy', 'name').sort({ createdAt: -1 });
    res.json(files);
  } else {
    res.status(404).json({ message: 'Workspace not found or user not a member' });
  }
});

// @desc    Handle file upload and create file record
// @route   POST /api/files/upload
// @access  Private
const uploadFile = asyncHandler(async (req, res) => {
  const { workspaceId } = req.body;
  const { originalname, filename, path: filePath, mimetype, size } = req.file;

  const file = new File({
    originalName: originalname,
    storedName: filename,
    path: `/${filePath.replace(/\\/g, "/")}`,
    mimetype,
    size,
    workspace: workspaceId,
    uploadedBy: req.user._id,
  });

  const createdFile = await file.save();
  res.status(201).json(createdFile);
});

// @desc    Delete a file
// @route   DELETE /api/files/:id
// @access  Private
const deleteFile = asyncHandler(async (req, res) => {
  const file = await File.findById(req.params.id);
  if (file) {
    // Add permission check if needed (e.g., only uploader or workspace owner can delete)
    const __dirname = path.resolve();
    const filePath = path.join(__dirname, file.path);
    
    fs.unlink(filePath, (err) => {
      if (err) {
        console.error(err);
        // still proceed to delete db record even if file deletion fails
      }
    });

    await file.deleteOne();
    res.json({ message: 'File removed' });
  } else {
    res.status(404).json({ message: 'File not found' });
  }
});

module.exports = { getFilesByWorkspace, uploadFile, deleteFile };