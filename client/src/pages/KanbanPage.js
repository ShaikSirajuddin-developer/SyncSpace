import React, { useState, useEffect, useCallback, memo } from "react";
import {
  Box,
  Button,
  Container,
  Typography,
  Paper,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  LinearProgress,
  TextField,
  Slider,
  Checkbox,
  MenuItem,
} from "@mui/material";
import { useParams } from "react-router-dom";
import AddIcon from "@mui/icons-material/Add";
import axios from "axios";

const statuses = ["To Do", "In Progress", "Review", "Done"];

// ----------------------
// Task Card (Modern Trello Style)
// ----------------------
const TaskCard = memo(({ task, onClick, moveTask }) => {
  const priorityColor =
    task.priority === "High"
      ? "#ff6b6b"
      : task.priority === "Medium"
      ? "#ffa500"
      : "#4caf50";

  return (
    <Paper
      sx={{
        p: 2,
        mt: 2,
        cursor: "pointer",
        borderRadius: 2,
        boxShadow: 3,
        backgroundColor: "#ffffff",
        transition: "transform 0.1s",
        "&:hover": {
          transform: "scale(1.02)",
          boxShadow: 6,
        },
      }}
      onClick={() => onClick(task)}
    >
      <Typography variant="subtitle1" fontWeight="bold">
        {task.title}
      </Typography>
      <Typography variant="body2" sx={{ mt: 0.5 }}>
        {task.description}
      </Typography>

      {/* Priority */}
      <Typography
        variant="caption"
        sx={{
          color: "#fff",
          backgroundColor: priorityColor,
          px: 1,
          borderRadius: 1,
          mt: 1,
          display: "inline-block",
        }}
      >
        {task.priority}
      </Typography>

      {/* Progress */}
      <Box mt={1}>
        <LinearProgress
          variant="determinate"
          value={Number(task.progress) || 0}
          sx={{
            height: 10,
            borderRadius: 5,
            "& .MuiLinearProgress-bar": { borderRadius: 5 },
          }}
        />
        <Typography variant="caption">{task.progress || 0}%</Typography>
      </Box>

      {/* Subtasks */}
      {task.subtasks?.length > 0 && (
        <Box mt={1}>
          {task.subtasks.map((st, i) => (
            <Typography key={i} variant="body2">
              {st.completed ? "✅" : "⬜"} {st.title}
            </Typography>
          ))}
        </Box>
      )}

      {/* Attachments */}
      {task.attachments && task.attachments.length > 0 && (
        <Box mt={1}>
          <Typography variant="body2" fontWeight="bold">
            Attachments:
          </Typography>
          {task.attachments.map((file, idx) => (
            <a
              key={idx}
              href={`http://localhost:5001${file.url}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: "block", color: "#1976d2", textDecoration: "none" }}
            >
              📎 {file.filename}
            </a>
          ))}
        </Box>
      )}

      {/* Comments */}
      {task.comments && task.comments.length > 0 && (
        <Box mt={2}>
          <Typography variant="body2" fontWeight="bold">
            Comments:
          </Typography>
          {task.comments.map((comment, idx) => (
            <Box
              key={idx}
              sx={{ mt: 1, p: 1, bgcolor: "#f5f5f5", borderRadius: "6px" }}
            >
              <Typography variant="body2">
                <strong>{comment.author?.name || "Unknown"}:</strong>{" "}
                {comment.content}
              </Typography>
            </Box>
          ))}
        </Box>
      )}

      {/* Workflow buttons */}
      <Box mt={1} display="flex" gap={1}>
        {task.status === "To Do" && (
          <Button
            size="small"
            variant="outlined"
            onClick={(e) => {
              e.stopPropagation();
              moveTask(task, "In Progress");
            }}
          >
            Start Task
          </Button>
        )}
        {task.status === "In Progress" && (
          <Button
            size="small"
            variant="outlined"
            onClick={(e) => {
              e.stopPropagation();
              moveTask(task, "Review");
            }}
          >
            Start Review
          </Button>
        )}
        {task.status === "Review" && (
          <>
            <Button
              size="small"
              variant="contained"
              color="success"
              onClick={(e) => {
                e.stopPropagation();
                moveTask(task, "Done");
              }}
            >
              Accept
            </Button>
            <Button
              size="small"
              variant="outlined"
              color="error"
              onClick={(e) => {
                e.stopPropagation();
                moveTask(task, "In Progress");
              }}
            >
              Decline
            </Button>
          </>
        )}
        {task.status === "Done" && (
          <Typography variant="caption" color="green">
            ✅ Completed
          </Typography>
        )}
      </Box>
    </Paper>
  );
});

// ----------------------
// Kanban Column
// ----------------------
const KanbanColumn = memo(({ status, tasks, handleOpen, moveTask }) => (
  <Paper
    sx={{
      flex: 1,
      p: 2,
      minHeight: "75vh",
      backgroundColor: "#f4f5f7",
      borderRadius: 2,
      display: "flex",
      flexDirection: "column",
    }}
  >
    <Typography variant="h6" fontWeight="bold" mb={1}>
      {status}
    </Typography>

    <Button
      startIcon={<AddIcon />}
      sx={{
        mb: 2,
        textTransform: "none",
        backgroundColor: "#e0f2ff",
        color: "#1976d2",
        fontWeight: "bold",
        borderRadius: 2,
        "&:hover": {
          backgroundColor: "#bbdefb",
        },
      }}
      onClick={() => handleOpen({ status })}
    >
      Add Task
    </Button>

    {tasks
      .filter((t) => t.status === status)
      .map((task) => (
        <TaskCard
          key={task._id}
          task={task}
          onClick={handleOpen}
          moveTask={moveTask}
        />
      ))}
  </Paper>
));


export default function KanbanPage() {
  const { workspaceId } = useParams();
  const userInfo = JSON.parse(localStorage.getItem("userInfo"));
  const config = { headers: { Authorization: `Bearer ${userInfo?.token}` } };

  const [tasks, setTasks] = useState([]);
  const [workspaceName, setWorkspaceName] = useState(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [tempComments, setTempComments] = useState([]);

  // ----------------------
  // Fetch tasks
  // ----------------------
  const fetchTasks = useCallback(async () => {
    if (!workspaceId) return;
    try {
      setLoading(true);
      const res = await axios.get(`/api/tasks/workspace/${workspaceId}`, config);
      setTasks(res.data);
    } catch (err) {
      console.error("Error fetching tasks:", err);
    } finally {
      setLoading(false);
    }
  }, [workspaceId]);

  // ----------------------
  // Fetch workspace
  // ----------------------
  const fetchWorkspaceName = useCallback(async () => {
    if (!workspaceId) return;
    try {
      const res = await axios.get(`/api/tasks/workspaces/${workspaceId}`, config);
      setWorkspaceName(res.data.name);
    } catch (err) {
      console.error("Error fetching workspace:", err);
      setWorkspaceName("Unknown Workspace");
    }
  }, [workspaceId]);

  useEffect(() => {
    fetchTasks();
    fetchWorkspaceName();
  }, [workspaceId]);

  // ----------------------
  // Helpers
  // ----------------------
  const updateTaskLocally = (updatedTask) => {
    setTasks((prev) =>
      prev.some((t) => t._id === updatedTask._id)
        ? prev.map((t) => (t._id === updatedTask._id ? updatedTask : t))
        : [...prev, updatedTask]
    );
  };

  const handleOpen = (task = {}) => {
    setSelectedTask({
      title: task.title || "",
      description: task.description || "",
      status: task.status || "To Do",
      subtasks: task.subtasks || [],
      attachments: task.attachments || [],
      comments: task.comments || [],
      priority: task.priority || "Low",
      progress: task.progress || 0,
      _id: task._id || null,
    });
    setOpen(true);
  };

  const handleClose = () => {
    setSelectedTask(null);
    setOpen(false);
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    try {
      await axios.delete(`/api/tasks/${taskId}`, config);
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
      if (selectedTask?._id === taskId) {
        handleClose();
      }
    } catch (err) {
      console.error("Error deleting task:", err);
      alert("Failed to delete task");
    }
  };

  const handleSave = async () => {
    if (!selectedTask) return;
    try {
      const taskData = {
        ...selectedTask,
        subtasks: selectedTask.subtasks || [],
        comments: selectedTask.comments || [],
        attachments: (selectedTask.attachments || []).map((a) => ({
          name: a.name,
        })),
        progress: Number(selectedTask.progress) || 0,
      };

      let res;
      if (selectedTask._id) {
        res = await axios.put(`/api/tasks/${selectedTask._id}`, taskData, config);
      } else {
        res = await axios.post(
          `/api/tasks/workspace/${workspaceId}`,
          taskData,
          config
        );
      }

      updateTaskLocally(res.data);
      handleClose();
    } catch (err) {
      console.error("Error saving task:", err);
    }
  };

  const moveTask = async (task, newStatus) => {
    if (!task._id) return console.error("Task ID missing");
    try {
      const res = await axios.patch(
        `/api/tasks/${task._id}/status`,
        { status: newStatus },
        config
      );
      updateTaskLocally(res.data);
    } catch (err) {
      console.error("Error moving task:", err);
    }
  };

  // ----------------------
  // Render
  // ----------------------
  return (
    <Container maxWidth="xl">
      <Typography variant="h4" gutterBottom>
        Kanban Board
      </Typography>

      {/* Workspace name */}
      {workspaceName === null ? (
        <Box display="flex" alignItems="center" gap={1}>
          <CircularProgress size={20} />{" "}
          <Typography>Loading workspace...</Typography>
        </Box>
      ) : (
        <Typography variant="h6" gutterBottom>
          Workspace: {workspaceName}
        </Typography>
      )}

      {loading && tasks.length === 0 ? (
        <Box display="flex" justifyContent="center" mt={5}>
          <CircularProgress />
        </Box>
      ) : (
        <Box display="flex" gap={2}>
          {statuses.map((status) => (
            <KanbanColumn
              key={status}
              status={status}
              tasks={tasks}
              handleOpen={handleOpen}
              moveTask={moveTask}
            />
          ))}
        </Box>
      )}

      {/* Task Modal */}
      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="md">
        <DialogTitle>Task Details</DialogTitle>
        <DialogContent dividers>
          {/* Title & Description */}
          <TextField
            fullWidth
            label="Title"
            margin="normal"
            value={selectedTask?.title || ""}
            onChange={(e) =>
              setSelectedTask({ ...selectedTask, title: e.target.value })
            }
          />
          <TextField
            fullWidth
            multiline
            label="Description"
            margin="normal"
            value={selectedTask?.description || ""}
            onChange={(e) =>
              setSelectedTask({ ...selectedTask, description: e.target.value })
            }
          />

          {/* Progress */}
          <Box mt={3}>
            <Typography gutterBottom>
              Progress: {selectedTask?.progress || 0}%
            </Typography>
            <Slider
              value={Number(selectedTask?.progress) || 0}
              onChange={(e, newValue) =>
                setSelectedTask({
                  ...selectedTask,
                  progress: Number(newValue),
                })
              }
              step={5}
              marks
              min={0}
              max={100}
              valueLabelDisplay="auto"
            />
          </Box>

          {/* Subtasks */}
          <Box mt={2}>
            <Typography variant="subtitle1">Subtasks</Typography>
            {selectedTask?.subtasks.map((subtask, idx) => (
              <Box key={idx} display="flex" alignItems="center" gap={1} mb={1}>
                <Checkbox
                  checked={subtask.completed}
                  onChange={(e) => {
                    const newSubtasks = [...selectedTask.subtasks];
                    newSubtasks[idx].completed = e.target.checked;
                    setSelectedTask({ ...selectedTask, subtasks: newSubtasks });
                  }}
                />
                <TextField
                  value={subtask.title}
                  onChange={(e) => {
                    const newSubtasks = [...selectedTask.subtasks];
                    newSubtasks[idx].title = e.target.value;
                    setSelectedTask({ ...selectedTask, subtasks: newSubtasks });
                  }}
                  size="small"
                  fullWidth
                />
              </Box>
            ))}
            <Button
              size="small"
              onClick={() =>
                setSelectedTask({
                  ...selectedTask,
                  subtasks: [
                    ...(selectedTask.subtasks || []),
                    { title: "", completed: false },
                  ],
                })
              }
            >
              Add Subtask
            </Button>
          </Box>

          {/* Attachments */}
          <Box mt={2}>
            <Typography variant="subtitle1">Attachments</Typography>
            <Box mt={1}>
              {selectedTask?.attachments?.map((file, idx) => (
                <Box key={idx} sx={{ mb: 1 }}>
                  <a
                    href={
                      file.url?.startsWith("http")
                        ? file.url
                        : `http://localhost:5001${file.url}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ textDecoration: "none", color: "#1976d2" }}
                  >
                    📎 {file.name || "Attachment"}
                  </a>
                </Box>
              ))}
            </Box>
            <input
              type="file"
              id="file-input"
              style={{ display: "none" }}
              onChange={async (e) => {
                const file = e.target.files[0];
                if (!file || !selectedTask._id) return;

                const formData = new FormData();
                formData.append("file", file);

                try {
                  const res = await axios.post(
                    `/api/tasks/${selectedTask._id}/attachments`,
                    formData,
                    {
                      headers: {
                        Authorization: `Bearer ${userInfo?.token}`,
                        "Content-Type": "multipart/form-data",
                      },
                    }
                  );

                  setSelectedTask({
                    ...selectedTask,
                    attachments: [
                      ...(selectedTask.attachments || []),
                      res.data,
                    ],
                  });

                  fetchTasks();
                } catch (err) {
                  console.error("Error uploading attachment:", err);
                }
              }}
            />
            <Button
              size="small"
              onClick={() => document.getElementById("file-input").click()}
            >
              Add Attachment
            </Button>
          </Box>

          {/* Priority */}
          <Box mt={2}>
            <TextField
              select
              label="Priority"
              value={selectedTask?.priority || "Low"}
              onChange={(e) =>
                setSelectedTask({ ...selectedTask, priority: e.target.value })
              }
              fullWidth
              margin="normal"
            >
              {["Low", "Medium", "High"].map((level) => (
                <MenuItem key={level} value={level}>
                  {level}
                </MenuItem>
              ))}
            </TextField>
          </Box>
          // Add this state inside KanbanPage component
const [tempComments, setTempComments] = useState([]);

// Inside Task Modal (DialogContent)
<Box mt={2}>
  <Typography variant="subtitle1">Comments</Typography>

  {/* Existing comments */}
  {selectedTask?.comments?.length > 0 &&
    selectedTask.comments.map((comment) => (
      <Box
        key={comment._id}
        sx={{ mb: 1, p: 1, bgcolor: "#f9f9f9", borderRadius: 1 }}
        display="flex"
        justifyContent="space-between"
        alignItems="center"
      >
        <Box>
          <Typography variant="body2" sx={{ fontWeight: "bold" }}>
            {comment.author?.name || "Unknown"}
          </Typography>
          <Typography variant="body2">{comment.content}</Typography>
        </Box>
        {comment._id && comment.author?._id === userInfo?.id && (
          <Button
            size="small"
            color="error"
            onClick={async () => {
              try {
                await axios.delete(
                  `/api/tasks/${selectedTask._id}/comments/${comment._id}`,
                  config
                );
                setSelectedTask({
                  ...selectedTask,
                  comments: selectedTask.comments.filter(
                    (c) => c._id !== comment._id
                  ),
                });
                fetchTasks();
              } catch (err) {
                console.error("Error deleting comment:", err);
              }
            }}
          >
            🗑
          </Button>
        )}
      </Box>
    ))}

  {/* Temporary new comments (before posting) */}
  {tempComments.map((comment, idx) => (
    <Box
      key={`temp-${idx}`}
      sx={{ mb: 1, p: 1, bgcolor: "#e0f7fa", borderRadius: 1 }}
      display="flex"
      justifyContent="space-between"
      alignItems="center"
    >
      <Box>
        <Typography variant="body2" sx={{ fontWeight: "bold" }}>
          {userInfo?.name || "You"}
        </Typography>
        <Typography variant="body2">{comment.content}</Typography>
      </Box>
      <Button
        size="small"
        color="error"
        onClick={() => {
          const newTemp = [...tempComments];
          newTemp.splice(idx, 1);
          setTempComments(newTemp);
        }}
      >
        🗑
      </Button>
    </Box>
  ))}

  {/* Input for new comment */}
  <TextField
    fullWidth
    size="small"
    label="Add a comment"
    value={selectedTask?.newComment || ""}
    onChange={(e) =>
      setSelectedTask({ ...selectedTask, newComment: e.target.value })
    }
    sx={{ mt: 1 }}
  />
  <Button
    size="small"
    sx={{ mt: 1 }}
    onClick={() => {
      if (!selectedTask.newComment?.trim()) return;

      // Add to temporary comments
      setTempComments([
        ...tempComments,
        { content: selectedTask.newComment },
      ]);
      setSelectedTask({ ...selectedTask, newComment: "" });
    }}
  >
    Add Comment
  </Button>
</Box>


        </DialogContent>

        <DialogActions>
          {selectedTask?._id && (
            <Button color="error" onClick={() => handleDeleteTask(selectedTask._id)}>
              Delete Task
            </Button>
          )}
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}