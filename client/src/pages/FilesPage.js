import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Box,
  Button,
  Container,
  Typography,
  CircularProgress,
  Select,
  MenuItem,
} from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import DeleteIcon from "@mui/icons-material/Delete";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import axios from "axios";
import { format } from "date-fns";
import "./FilesPage.css";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";

const FilesPage = () => {
  const [files, setFiles] = useState([]);
  const [workspaces, setWorkspaces] = useState([]);
  const [activeWorkspace, setActiveWorkspace] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fileInputRef = useRef();
  const userInfo = JSON.parse(localStorage.getItem("userInfo"));

  const fetchData = useCallback(
    async (workspaceId) => {
      if (!userInfo?.token) return;
      setLoading(true);
      setError("");
      try {
        const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
        const { data: workspacesData } = await axios.get("/api/workspaces", config);
        setWorkspaces(workspacesData);

        const targetWorkspaceId =
          workspaceId || (workspacesData.length > 0 ? workspacesData[0]._id : null);
        if (targetWorkspaceId) {
          setActiveWorkspace(targetWorkspaceId);
          const { data: filesData } = await axios.get(
            `/api/files/${targetWorkspaceId}`,
            config
          );
          setFiles(filesData);
        } else {
          setFiles([]);
        }
      } catch (err) {
        setError("Failed to fetch data.");
      } finally {
        setLoading(false);
      }
    },
    [userInfo?.token]
  );

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleUploadClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file || !activeWorkspace) return;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("workspaceId", activeWorkspace);

    try {
      const config = {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${userInfo.token}`,
        },
      };
      await axios.post("/api/files/upload", formData, config);
      fetchData(activeWorkspace);
    } catch (err) {
      setError("File upload failed.");
      console.error(err);
    }
  };

  const handleDelete = async (fileId) => {
    if (window.confirm("Are you sure you want to delete this file?")) {
      try {
        const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
        await axios.delete(`/api/files/${fileId}`, config);
        fetchData(activeWorkspace);
      } catch (err) {
        setError("Failed to delete file.");
        console.error(err);
      }
    }
  };

  return (
    <Container maxWidth="lg" className="files-container">
      {/* Header */}
      <div className="files-header">
        <h1>Files & Versions</h1>
        <div className="files-actions">
          <Select
            value={activeWorkspace}
            onChange={(e) => fetchData(e.target.value)}
            displayEmpty
            sx={{ minWidth: 180, mr: 2, background: "var(--background-secondary)" }}
          >
            {workspaces.map((ws) => (
              <MenuItem key={ws._id} value={ws._id}>
                {ws.name}
              </MenuItem>
            ))}
          </Select>
          <input
            type="file"
            ref={fileInputRef}
            style={{ display: "none" }}
            onChange={handleFileChange}
          />
          <Button className="upload-button" onClick={handleUploadClick} disabled={!activeWorkspace}>
            Upload File
          </Button>
        </div>
      </div>

      {/* File grid */}
      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
          <CircularProgress />
        </Box>
      ) : error ? (
        <Typography color="error" sx={{ mb: 2 }}>
          {error}
        </Typography>
      ) : files.length === 0 ? (
        <Typography sx={{ textAlign: "center", mt: 6, color: "var(--text-secondary)" }}>
          No files uploaded yet. Start by uploading a file!
        </Typography>
      ) : (
        <div className="file-list">
          {files.map((file) => (
            <div key={file._id} className="file-card">
              <div className="file-header">
                <InsertDriveFileIcon className="file-icon" />
                <span className="file-name">{file.originalName}</span>
              </div>
              <div className="file-meta">
                <div>Uploaded by: {file.uploadedBy?.name || "Unknown"}</div>
                <div>{format(new Date(file.createdAt), "PPpp")}</div>
                <div>{(file.size / 1024).toFixed(2)} KB</div>
              </div>
              <div className="file-actions">
                <Button
                  className="view-btn"
                  href={file.path}
                  download
                  startIcon={<DownloadIcon />}
                >
                  Download
                </Button>
                <Button
                  className="delete-btn"
                  onClick={() => handleDelete(file._id)}
                  startIcon={<DeleteIcon />}
                >
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Container>
  );
};

export default FilesPage;