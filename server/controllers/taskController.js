const Task = require("../models/Task");
const Workspace = require("../models/Workspace");
const multer = require("multer");
const path = require("path");
// ----------------------
// File upload setup
// ----------------------
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// ----------------------
// Get all tasks in a workspace
// ----------------------
const getTasksByWorkspace = async (req, res) => {
  try {
    const { workspaceId } = req.params;
    if (!workspaceId || workspaceId === "undefined") {
      return res.status(400).json({ message: "Workspace ID is required" });
    }

    const tasks = await Task.find({ workspace: workspaceId })
  .populate("workspace", "name")
  .populate("comments.author", "name");  // ✅ so you get user names

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// ----------------------
// Create new task
// ----------------------
const createTask = async (req, res) => {
  const { workspaceId } = req.params;
  const { title, description, status } = req.body;

  if (!title) {
    return res.status(400).json({ message: "Title is required" });
  }

  try {
    const task = new Task({
      title,
      description,
      status: status || "To Do",
      workspace: workspaceId,
      createdBy: req.user._id,
    });

    const createdTask = await task.save();
    res.status(201).json(createdTask);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
};

// ----------------------
// Update task
// ----------------------
const updateTask = async (req, res) => {
  const { taskId } = req.params;
  const {
    title,
    description,
    status,
    priority,
    assignees,
    dueDate,
    startDate,
    subtasks,
    attachments,
  } = req.body;

  try {
    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) {
      task.status = status;
      task.history.push({ action: `Moved to ${status}`, by: req.user._id });
    }
    if (priority !== undefined) task.priority = priority;
    if (assignees !== undefined) task.assignees = assignees;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (startDate !== undefined) task.startDate = startDate;
    if (subtasks !== undefined) {
      task.subtasks = subtasks;
      const completed = subtasks.filter((s) => s.completed).length;
      task.progress =
        subtasks.length > 0 ? Math.round((completed / subtasks.length) * 100) : 0;
    }
    if (attachments !== undefined) task.attachments = attachments;

    await task.save();
    res.json(task);
  } catch (err) {
    console.error("Error updating task:", err);
    res.status(500).json({ message: "Server Error" });
  }
};

// ----------------------
// Update task status (workflow: To Do → In Progress → Review → Done)
// ----------------------
const updateTaskStatus = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { status } = req.body;
    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    task.status = status;
    task.history.push({ action: `Moved to ${status}`, by: req.user._id });
    await task.save();

    res.json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ----------------------
// Add comment
// ----------------------
const addComment = async (req, res) => {
  const { taskId } = req.params;
  const { content } = req.body;

  if (!content) {
    return res.status(400).json({ message: "Content is required" });
  }

  try {
    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const newComment = {
      content,
      author: req.user._id,
    };

    task.comments.push(newComment);
    await task.save();
    await task.populate("comments.author", "name");

    res.status(201).json(task.comments[task.comments.length - 1]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
};

// ----------------------
// Upload attachment
// ----------------------
const uploadAttachment = async (req, res) => {
  try {
    const { taskId } = req.params;
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const newAttachment = {
      filename: req.file.originalname,
      url: `/uploads/${req.file.filename}`,
      uploadedBy: req.user._id,
    };

    task.attachments.push(newAttachment);
    await task.save();

    res.json(newAttachment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error" });
  }
};

// ----------------------
// Get workspace name (instead of ID)
// ----------------------
const getWorkspace = async (req, res) => {
  try {
    const workspace = await Workspace.findById(req.params.id);
    if (!workspace) return res.status(404).json({ message: "Workspace not found" });

    res.json({ id: workspace._id, name: workspace.name });
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
};

// ----------------------
// Delete task (cascade: attachments + comments cleanup)
// ----------------------
const deleteTask = async (req, res) => {
  try {
    const { taskId } = req.params;
    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    // Delete files from disk
    if (task.attachments?.length > 0) {
      task.attachments.forEach((att) => {
        if (att.url) {
          const filePath = path.join(__dirname, "..", att.url.replace(/^\//, "")); 
          fs.unlink(filePath, (err) => {
            if (err) console.warn("Could not delete file:", filePath);
          });
        }
      });
    }

    // Delete task from DB
    await Task.deleteOne({ _id: taskId });

    res.json({ message: "Task and attachments deleted successfully" });
  } catch (err) {
    console.error("Error deleting task:", err);
    res.status(500).json({ message: "Server Error" });
  }
};
// ----------------------
// Delete comment
// ----------------------
const deleteComment = async (req, res) => {
  try {
    const { taskId, commentId } = req.params;

    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    const comment = task.comments.id(commentId);
    if (!comment) return res.status(404).json({ message: "Comment not found" });

    // Only author or admin can delete
    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to delete this comment" });
    }

    comment.deleteOne(); // removes embedded comment
    await task.save();

    res.json({ message: "Comment deleted successfully", commentId });
  } catch (err) {
    console.error("Error deleting comment:", err);
    res.status(500).json({ message: "Server Error" });
  }
};


module.exports = {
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
};