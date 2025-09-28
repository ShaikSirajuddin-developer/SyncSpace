import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Box, Button, Container, Typography, CircularProgress, Paper, TextField, IconButton, Select, MenuItem, Avatar } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import axios from 'axios';
import './ChatPage.css';

const ChatPage = () => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [workspaces, setWorkspaces] = useState([]);
  const [activeWorkspace, setActiveWorkspace] = useState('');
  const [loading, setLoading] = useState(true);

  const userInfo = JSON.parse(localStorage.getItem('userInfo'));
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchChatData = useCallback(async (workspaceId) => {
    if (!userInfo?.token) return;
    setLoading(true);
    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      const { data: workspacesData } = await axios.get('/api/workspaces', config);
      setWorkspaces(workspacesData);
      
      const targetWorkspaceId = workspaceId || (workspacesData.length > 0 ? workspacesData[0]._id : null);
      if (targetWorkspaceId) {
        setActiveWorkspace(targetWorkspaceId);
        const { data: messagesData } = await axios.get(`/api/messages/${targetWorkspaceId}`, config);
        setMessages(messagesData);
      }
    } catch (err) {
      console.error("Failed to fetch chat data.", err);
    } finally {
      setLoading(false);
    }
  }, [userInfo?.token]);

  useEffect(() => {
    fetchChatData();
  }, [fetchChatData]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeWorkspace) return;

    const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
    const messageData = { content: newMessage, workspaceId: activeWorkspace };

    try {
      await axios.post('/api/messages', messageData, config);
      setNewMessage('');
      fetchChatData(activeWorkspace); // Refresh messages after sending
    } catch (err) {
      console.error("Failed to send message", err);
    }
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', my: 4 }}>
        <Typography variant="h4" component="h1">Team Chat</Typography>
        <Select value={activeWorkspace} onChange={(e) => fetchChatData(e.target.value)} displayEmpty sx={{minWidth: 180}}>
          {workspaces.map(ws => <MenuItem key={ws._id} value={ws._id}>{ws.name}</MenuItem>)}
        </Select>
      </Box>

      <Paper elevation={3} className="chat-container">
        <Box className="message-list">
          {loading ? <CircularProgress /> : messages.map(msg => (
            <Box key={msg._id} className={`message ${msg.sender._id === userInfo._id ? 'sent' : 'received'}`}>
              <Avatar className="message-avatar" src={msg.sender.avatar || `https://i.pravatar.cc/150?u=${msg.sender._id}`} />
              <Box>
                <Typography className="message-sender">{msg.sender.name}</Typography>
                <Paper className="message-bubble">
                  <Typography>{msg.content}</Typography>
                </Paper>
              </Box>
            </Box>
          ))}
          <div ref={messagesEndRef} />
        </Box>
        <Box component="form" onSubmit={handleSendMessage} className="message-form">
          <TextField 
            fullWidth 
            variant="outlined" 
            placeholder="Type a message..." 
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            disabled={!activeWorkspace}
          />
          <IconButton type="submit" color="primary" disabled={!newMessage.trim()}>
            <SendIcon />
          </IconButton>
        </Box>
      </Paper>
    </Container>
  );
};

export default ChatPage;