const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const {
  getTasksByWorkspace,
  deleteTask,
  createTask,
  updateTask,
  updateTaskStatus,
  addComment,
  uploadAttachment,
  getWorkspace,
  upload,
  deleteComment,
} = require("../controllers/taskController");

const router = express.Router();

// All routes protected
router.use(protect);

// Workspace routes
router.get("/workspace/:workspaceId", getTasksByWorkspace);
router.post("/workspace/:workspaceId", createTask);
router.get("/workspaces/:id", getWorkspace);

// Task routes
router.put("/:taskId", updateTask);
router.patch("/:taskId/status", updateTaskStatus);

// Comments
router.post("/:taskId/comments", addComment);

// Attachments
router.post("/:taskId/attachments", upload.single("file"), uploadAttachment);

// Delete task
router.delete("/:taskId", deleteTask);
router.delete("/:taskId/comments/:commentId", protect, deleteComment);


module.exports = router;