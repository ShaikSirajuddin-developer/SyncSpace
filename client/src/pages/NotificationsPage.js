import React, { useState, useEffect, useCallback } from 'react';
import { Box, Button, Container, Typography, CircularProgress, Paper, List, ListItem, ListItemText, ListItemAvatar, Avatar, Tabs, Tab, Divider } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { formatDistanceToNow } from 'date-fns';
import './NotificationsPage.css';

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const navigate = useNavigate();

  const userInfo = JSON.parse(localStorage.getItem('userInfo'));

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      const { data } = await axios.get('/api/notifications', config);
      setNotifications(data);
    } catch (err) {
      setError('Failed to fetch notifications.');
    } finally {
      setLoading(false);
    }
  }, [userInfo.token]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleFilterChange = (event, newValue) => {
    setFilter(newValue);
  };

  const handleMarkAllAsRead = async () => {
    try {
        const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
        await axios.put('/api/notifications/read-all', {}, config);
        fetchNotifications();
    } catch (err) {
        console.error("Failed to mark all as read", err);
    }
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
        try {
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
            await axios.put(`/api/notifications/${notification._id}/read`, {}, config);
            setNotifications(prev => prev.map(n => n._id === notification._id ? {...n, isRead: true} : n));
        } catch(err) {
            console.error("Failed to mark as read", err);
        }
    }
    navigate(notification.link);
  };

  const filteredNotifications = notifications.filter(n => filter === 'all' || n.type === filter);

  return (
    <Container maxWidth="md">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', my: 4 }}>
        <Typography variant="h4" component="h1">Notifications</Typography>
        <Button variant="outlined" onClick={handleMarkAllAsRead} disabled={notifications.every(n => n.isRead)}>
          Mark all as read
        </Button>
      </Box>

      <Paper>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={filter} onChange={handleFilterChange} variant="scrollable" scrollButtons="auto">
            <Tab label="All" value="all" />
            <Tab label="Invitations" value="invitation" /> {/* <-- THE FIX IS HERE */}
            <Tab label="Mentions" value="mention" />
            <Tab label="Comments" value="comment" />
            <Tab label="Documents" value="document_update" />
            <Tab label="System" value="system_alert" />
          </Tabs>
        </Box>
        
        {loading ? <Box sx={{ p: 4, textAlign: 'center' }}><CircularProgress /></Box> :
         error ? <Typography color="error" sx={{ p: 4 }}>{error}</Typography> :
        <List sx={{ p: 0 }}>
          {filteredNotifications.length > 0 ? (
            filteredNotifications.map((n, index) => (
              <React.Fragment key={n._id}>
                <ListItem
                  className={`notification-item ${!n.isRead ? 'unread' : ''}`}
                  onClick={() => handleNotificationClick(n)}
                >
                  <ListItemAvatar>
                    <Avatar className="notification-avatar" src={n.sender?.avatar || `https://i.pravatar.cc/150?u=${n.sender?._id}`} />
                  </ListItemAvatar>
                  <ListItemText
                    primary={n.message}
                    secondary={n.sender ? `From: ${n.sender.name}` : 'System Notification'}
                    className="notification-message"
                  />
                  <Typography className="notification-time">
                    {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                  </Typography>
                </ListItem>
                {index < filteredNotifications.length - 1 && <Divider component="li" />}
              </React.Fragment>
            ))
          ) : (
            <Typography sx={{ p: 4, textAlign: 'center', color: 'text.secondary' }}>
              You have no notifications in this category.
            </Typography>
          )}
        </List>}
      </Paper>
    </Container>
  );
};

export default NotificationsPage;