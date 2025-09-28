const mongoose = require("mongoose");

const updateTaskStatus = async (req, res) => {
  const { taskId } = req.params;
  const { status } = req.body;

  try {
    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    task.status = status;
    task.history.push({ action: `Moved to ${status}`, by: req.user._id });
    await task.save();

    res.json(task);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
};

const subtaskSchema = mongoose.Schema({
  title: { type: String, required: true },
  completed: { type: Boolean, default: false }
}, { timestamps: true });

const commentSchema = mongoose.Schema({
  content: { type: String, required: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true });

const attachmentSchema = mongoose.Schema({
  filename: String,
  url: String,
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
}, { timestamps: true });

const taskSchema = mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true },

  status: {
    type: String,
    enum: ["To Do", "In Progress", "Review", "Done"],
    default: "To Do",
  },

  priority: { type: String, enum: ["Low", "Medium", "High"], default: "Low" },

  labels: [{ type: String }],

  assignees: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],

  dueDate: { type: Date },
  startDate: { type: Date },

  progress: { type: Number, default: 0 }, // manual % or derived from subtasks

  subtasks: [subtaskSchema],
  attachments: [attachmentSchema],
  comments: [commentSchema],

  workspace: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "Workspace" },
  createdBy: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "User" },
  completedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

  history: [
    {
      action: String, // "created", "moved", "updated"
      by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      timestamp: { type: Date, default: Date.now }
    }
  ],

  archived: { type: Boolean, default: false },
}, { timestamps: true });

const Task = mongoose.model("Task", taskSchema);

module.exports = Task;