import React, { useState, useEffect } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import axios from 'axios';
import {
  Box,
  Container,
  Typography,
  Button,
  TextField,
  Grid,
  Card,
  CardContent,
  CardActionArea,
  CircularProgress,
  Paper,
} from '@mui/material';

const HomePage = () => {
  const [workspaces, setWorkspaces] = useState([]);
  const [newWorkspaceName, setNewWorkspaceName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchWorkspaces = async (token) => {
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      setLoading(true);
      const { data } = await axios.get('/api/workspaces', config);
      setWorkspaces(data);
    } catch (err) {
      setError('Could not fetch workspaces.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const storedUserInfo = JSON.parse(localStorage.getItem('userInfo'));
    if (storedUserInfo && storedUserInfo.token) {
      fetchWorkspaces(storedUserInfo.token);
    } else {
      navigate('/login');
    }
  }, [navigate]);

  const handleCreateWorkspace = async (e) => {
    e.preventDefault();
    if (!newWorkspaceName) return;
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    try {
      const config = {
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo.token}` },
      };
      await axios.post('/api/workspaces', { name: newWorkspaceName }, config);
      setNewWorkspaceName('');
      fetchWorkspaces(userInfo.token);
    } catch (err) {
      setError('Could not create workspace.');
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 6, mb: 6 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 6 }}>
        <Box>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Your Workspaces
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage and access your collaborative spaces
          </Typography>
        </Box>

        <Paper
          component="form"
          onSubmit={handleCreateWorkspace}
          elevation={0}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            p: 1.5,
            borderRadius: 3,
            border: '1px solid #e5e7eb',
            backgroundColor: '#fff',
          }}
        >
          <TextField
            placeholder="New workspace name"
            variant="outlined"
            size="small"
            value={newWorkspaceName}
            onChange={(e) => setNewWorkspaceName(e.target.value)}
            sx={{ minWidth: 220 }}
            InputProps={{ sx: { borderRadius: 2 } }}
            required
          />
          <Button
            type="submit"
            variant="contained"
            sx={{
              borderRadius: 2,
              px: 3,
              textTransform: 'none',
              fontWeight: 600,
              boxShadow: 'none',
            }}
          >
            Create
          </Button>
        </Paper>
      </Box>

      {/* Error Message */}
      {error && (
        <Typography color="error" sx={{ mb: 3 }}>
          {error}
        </Typography>
      )}

      {/* Workspace Grid */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={4}>
          {workspaces.map((ws) => (
            <Grid item key={ws._id} xs={12} sm={6} md={4}>
              <Card
                elevation={0}
                sx={{
                  height: '100%',
                  borderRadius: 3,
                  border: '1px solid #e5e7eb',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.05)',
                  transition: '0.2s',
                  '&:hover': {
                    boxShadow: '0 8px 20px rgba(0,0,0,0.08)',
                    transform: 'translateY(-2px)',
                  },
                }}
              >
                <CardActionArea
                  component={RouterLink}
                  to={`/workspace/${ws._id}`}
                  sx={{ height: '100%', p: 2 }}
                >
                  <CardContent>
                    <Typography variant="h6" fontWeight="600" gutterBottom>
                      {ws.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {ws.members ? ws.members.length : 0} member(s)
                    </Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
};

export default HomePage;