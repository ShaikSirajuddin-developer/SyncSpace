import React, { useState, useEffect, useCallback } from 'react';
import { 
  Box, Button, Container, Typography, IconButton, Menu, MenuItem, 
  Dialog, DialogTitle, DialogContent, TextField, DialogActions, CircularProgress, 
  Paper, Select 
} from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import AddIcon from '@mui/icons-material/Add';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { format } from 'date-fns';
import './DocumentsPage.css';

const DocumentsPage = () => {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState([]);
  const [workspaces, setWorkspaces] = useState([]);
  const [workspaceMembers, setWorkspaceMembers] = useState([]);
  const [activeWorkspace, setActiveWorkspace] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedDoc, setSelectedDoc] = useState(null);

  // Dialogs
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);
  const [isRenameModalOpen, setRenameModalOpen] = useState(false);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isShareModalOpen, setShareModalOpen] = useState(false);

  // Form states
  const [documentName, setDocumentName] = useState('');
  const [shareUserId, setShareUserId] = useState('');
  const [externalShare, setExternalShare] = useState('');

  const userInfo = JSON.parse(localStorage.getItem('userInfo'));

  const fetchWorkspacesAndDocuments = useCallback(async (workspaceId) => {
    if (!userInfo?.token) return;
    setLoading(true);
    setError('');

    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      const { data: workspacesData } = await axios.get('/api/workspaces', config);
      setWorkspaces(workspacesData);

      const targetWorkspaceId = workspaceId || (workspacesData[0]?._id || null);

      if (targetWorkspaceId) {
        setActiveWorkspace(targetWorkspaceId);
        const { data } = await axios.get(`/api/documents/workspace/${targetWorkspaceId}`, config);
        setDocuments(data.documents || []);
        setWorkspaceMembers(data.members || []);
      } else {
        setDocuments([]);
        setWorkspaceMembers([]);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch data. Make sure you have created a workspace.');
    } finally {
      setLoading(false);
    }
  }, [userInfo?.token]);

  useEffect(() => {
    fetchWorkspacesAndDocuments();
  }, [fetchWorkspacesAndDocuments]);

  const handleWorkspaceChange = (e) => fetchWorkspacesAndDocuments(e.target.value);

  const handleMenuClick = (e, doc) => { setAnchorEl(e.currentTarget); setSelectedDoc(doc); };
  const handleMenuClose = () => { setAnchorEl(null); };

  const handleCreate = async () => {
    if (!documentName || !activeWorkspace) return;
    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      await axios.post('/api/documents', { name: documentName, workspaceId: activeWorkspace }, config);
      setCreateModalOpen(false); setDocumentName(''); 
      fetchWorkspacesAndDocuments(activeWorkspace);
    } catch (err) { console.error(err); }
  };

  const handleRename = async () => {
    if (!documentName) return;
    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      await axios.put(`/api/documents/${selectedDoc._id}`, { name: documentName }, config);
      setRenameModalOpen(false); setDocumentName(''); 
      fetchWorkspacesAndDocuments(activeWorkspace);
    } catch (err) { console.error(err); }
  };

  const handleDelete = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      await axios.delete(`/api/documents/${selectedDoc._id}`, config);
      setDeleteModalOpen(false); 
      fetchWorkspacesAndDocuments(activeWorkspace);
    } catch (err) { console.error(err); }
  };

  const handleShare = async () => {
    if (!shareUserId && !externalShare) return;
    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      await axios.post(`/api/documents/${selectedDoc._id}/share`, { userId: shareUserId, externalEmail: externalShare }, config);
      setShareModalOpen(false); setShareUserId(''); setExternalShare(''); 
      alert('Document shared successfully');
    } catch (err) { console.error(err); }
  };

  return (
    <Container maxWidth="xl" className="documents-container">
      {/* Header */}
      <Box className="documents-header">
        <Typography variant="h4">Documents</Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Select value={activeWorkspace} onChange={handleWorkspaceChange} displayEmpty className="workspace-selector">
            {workspaces.map(ws => <MenuItem key={ws._id} value={ws._id}>{ws.name}</MenuItem>)}
          </Select>
          <Button className="create-document-btn" startIcon={<AddIcon />} onClick={() => setCreateModalOpen(true)} disabled={!activeWorkspace}>
            Create Document
          </Button>
        </Box>
      </Box>

      {/* Content */}
      {loading ? (
        <Box className="documents-loading"><CircularProgress /></Box>
      ) : error ? (
        <Typography color="error">{error}</Typography>
      ) : (
        <Box className="documents-grid">
          {documents.map(doc => (
            <Box 
              key={doc._id} 
              className="document-card"  
              onClick={() => navigate(`/documents/${doc._id}`)} 
              style={{ cursor: "pointer" }}
            >
              <Typography className="document-title">{doc.name}</Typography>
              <Typography className="document-description">Created by: {doc.createdBy?.name || 'Unknown'}</Typography>
              <Typography className="document-description">Last modified: {format(new Date(doc.updatedAt), 'PPpp')}</Typography>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                <IconButton onClick={(e) => { e.stopPropagation(); handleMenuClick(e, doc); }}>
                  <MoreVertIcon />
                </IconButton>
              </Box>
            </Box>
          ))}
        </Box>
      )}

      {/* Menu for actions */}
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
        <MenuItem onClick={() => { setRenameModalOpen(true); setDocumentName(selectedDoc?.name || ''); handleMenuClose(); }}>Rename</MenuItem>
        <MenuItem onClick={() => { setDeleteModalOpen(true); handleMenuClose(); }}>Delete</MenuItem>
        <MenuItem onClick={() => { setShareModalOpen(true); handleMenuClose(); }}>Share</MenuItem>
      </Menu>

      {/* Create Modal */}
      <Dialog open={isCreateModalOpen} onClose={() => setCreateModalOpen(false)}>
        <DialogTitle>Create New Document</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Document Name"
            fullWidth
            value={documentName}
            onChange={(e) => setDocumentName(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateModalOpen(false)}>Cancel</Button>
          <Button onClick={handleCreate} variant="contained" color="primary">Create</Button>
        </DialogActions>
      </Dialog>

      {/* Rename Modal */}
      <Dialog open={isRenameModalOpen} onClose={() => setRenameModalOpen(false)}>
        <DialogTitle>Rename Document</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="New Name"
            fullWidth
            value={documentName}
            onChange={(e) => setDocumentName(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRenameModalOpen(false)}>Cancel</Button>
          <Button onClick={handleRename} variant="contained" color="primary">Rename</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Modal */}
      <Dialog open={isDeleteModalOpen} onClose={() => setDeleteModalOpen(false)}>
        <DialogTitle>Delete Document</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete <b>{selectedDoc?.name}</b>?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteModalOpen(false)}>Cancel</Button>
          <Button onClick={handleDelete} variant="contained" color="error">Delete</Button>
        </DialogActions>
      </Dialog>

      {/* Share Modal */}
      <Dialog open={isShareModalOpen} onClose={() => setShareModalOpen(false)}>
        <DialogTitle>Share Document</DialogTitle>
        <DialogContent>
          <TextField
            margin="dense"
            label="User ID (optional)"
            fullWidth
            value={shareUserId}
            onChange={(e) => setShareUserId(e.target.value)}
          />
          <TextField
            margin="dense"
            label="External Email (optional)"
            fullWidth
            value={externalShare}
            onChange={(e) => setExternalShare(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShareModalOpen(false)}>Cancel</Button>
          <Button onClick={handleShare} variant="contained" color="primary">Share</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default DocumentsPage;