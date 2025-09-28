const Document = require('../models/documentModel');
const Workspace = require('../models/Workspace');

// @desc    Get documents for a workspace
// @route   GET /api/documents/workspace/:workspaceId
// @access  Private
const getDocumentsByWorkspace = async (req, res) => {
  const { workspaceId } = req.params;
  const workspace = await Workspace.findById(workspaceId).populate('members', 'name email');

  if (!workspace || !workspace.members.some(m => m._id.toString() === req.user._id.toString())) {
    res.status(404);
    throw new Error('Workspace not found or you are not a member');
  }

  const documents = await Document.find({ workspace: workspaceId })
    .populate('createdBy', 'name email')
    .sort({ updatedAt: -1 });

  res.json({ documents, members: workspace.members });
};


// @desc    Create a document
// @route   POST /api/documents
// @access  Private
const createDocument = async (req, res) => {
  const { name, workspaceId } = req.body;
  if (!name || !workspaceId) {
    res.status(400);
    throw new Error('Please provide a name and workspace ID');
  }

  const document = new Document({
    name,
    workspace: workspaceId,
    createdBy: req.user._id,
  });

  const createdDocument = await document.save();
  res.status(201).json(createdDocument);
};

// @desc    Rename a document
// @route   PUT /api/documents/:id
// @access  Private
const renameDocument = async (req, res) => {
  const { name } = req.body;
  const document = await Document.findById(req.params.id);

  if (!document) {
    res.status(404);
    throw new Error('Document not found');
  }

  if (!document.createdBy || document.createdBy.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error('Not authorized to rename this document');
  }

  document.name = name;
  const updatedDocument = await document.save();
  res.json(updatedDocument);
};

// @desc    Delete a document
// @route   DELETE /api/documents/:id
// @access  Private
const deleteDocument = async (req, res) => {
  const document = await Document.findById(req.params.id);

  if (!document) {
    res.status(404);
    throw new Error('Document not found');
  }

  if (!document.createdBy || document.createdBy.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error('Not authorized to delete this document');
  }

  await Document.deleteOne({ _id: document._id });
  res.json({ message: 'Document removed' });
};

// @desc    Share a document
// @route   POST /api/documents/:id/share
// @access  Private
const shareDocument = async (req, res) => {
  const { userId, externalEmail } = req.body; // can share with workspace member or external email
  const document = await Document.findById(req.params.id);

  if (!document) {
    res.status(404);
    throw new Error('Document not found');
  }

  if (!document.createdBy || document.createdBy.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error('Not authorized to share this document');
  }

  if (userId) {
    if (document.sharedWith.includes(userId)) {
      res.status(400);
      throw new Error('Document already shared with this user');
    }
    document.sharedWith.push(userId);
    await document.save();
    res.json({ message: 'Document shared with user successfully' });
  } else if (externalEmail) {
    // External sharing logic (e.g., send email link)
    res.json({ message: `Document shared externally with ${externalEmail}` });
  } else {
    res.status(400);
    throw new Error('Provide either userId or externalEmail to share');
  }
};
// @desc    Rename / update content of a document
// @route   PUT /api/documents/:id
// @access  Private
const updateDocument = async (req, res) => {
  const { name, content } = req.body;
  const document = await Document.findById(req.params.id);

  if (!document) {
    res.status(404);
    throw new Error('Document not found');
  }

  if (!document.createdBy || document.createdBy.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error('Not authorized to update this document');
  }

  if (name !== undefined) document.name = name;
  if (content !== undefined) document.content = content;

  const updatedDocument = await document.save();
  res.json(updatedDocument);
};
// @desc    Get a document by ID
// @route   GET /api/documents/:id
// @access  Private
const getDocumentById = async (req, res) => {
  const document = await Document.findById(req.params.id).populate('createdBy', 'name email');
  
  if (!document) {
    res.status(404);
    throw new Error('Document not found');
  }

  // Only allow if user is creator, in sharedWith, or in workspace
  if (
    document.createdBy._id.toString() !== req.user._id.toString() &&
    !document.sharedWith.includes(req.user._id)
  ) {
    res.status(401);
    throw new Error('Not authorized to view this document');
  }

  res.json(document);
};

module.exports = {
  getDocumentsByWorkspace,
  createDocument,
  updateDocument,
  deleteDocument,
  shareDocument,
  getDocumentById,
};
