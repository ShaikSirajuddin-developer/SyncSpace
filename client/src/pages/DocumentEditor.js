import React, { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { Box, Typography, CircularProgress } from '@mui/material';

const DocumentEditor = () => {
  const { id } = useParams(); // documentId
  const [document, setDocument] = useState(null);
  const [content, setContent] = useState('');
  const [status, setStatus] = useState(''); // saving status
  const userInfo = JSON.parse(localStorage.getItem('userInfo'));

  // fetch doc on load
  useEffect(() => {
    const fetchDoc = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
        const { data } = await axios.get(`/api/documents/${id}`, config);
        setDocument(data);
        setContent(data.content || '');
      } catch (err) {
        console.error('Error fetching doc:', err);
      }
    };
    fetchDoc();
  }, [id, userInfo?.token]);

  // auto-save every 2s
  useEffect(() => {
    if (!document) return;
    const interval = setInterval(async () => {
      try {
        setStatus('Saving...');
        const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
        await axios.put(`/api/documents/${id}`, { content }, config);
        setStatus('All changes saved');
      } catch (err) {
        console.error('Auto-save error:', err);
        setStatus('Error saving');
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [id, content, userInfo?.token, document]);

  if (!document) return <CircularProgress />;

  return (
    <Box sx={{ p: 2, width: '800px', height: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'flex-left', alignItems: 'stretch', gap: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="h6">{document.name}</Typography>
        <Typography variant="body2" color="textSecondary">{status}</Typography>
      </Box>

      <ReactQuill
        theme="snow"
        value={content}
        onChange={setContent}
        style={{ flex: 1, backgroundColor: '#fff' }}
      />
    </Box>
  );
};

export default DocumentEditor;
