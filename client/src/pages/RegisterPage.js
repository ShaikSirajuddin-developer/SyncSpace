import React, { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Box, Button, Container, TextField, Typography, Grid, Divider } from '@mui/material';
import GoogleIcon from '@mui/icons-material/Google';
import GitHubIcon from '@mui/icons-material/GitHub';
import axios from 'axios';
import './RegisterPage.css'; // new css for styling

const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post('/api/auth/register', { name, email, password });
      localStorage.setItem('userInfo', JSON.stringify(data));
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    }
  };

  const handleGoogleSignup = () => {
    window.location.href = 'http://localhost:5001/api/auth/google';
  };

  const handleGitHubSignup = () => {
    window.location.href = 'http://localhost:5001/api/auth/github';
  };

  return (
    <Grid container component="main" className="register-container">
      {/* Image Panel */}
      <Grid item xs={12} sm={6} md={6} className="image-panel">
        <Box className="image-overlay" />
        <Box className="image-panel-content">
          <Typography component="h1" variant="h2">
            SyncSpace
          </Typography>
          <Typography variant="h6">
            Your All-In-One Collaboration Hub
          </Typography>
        </Box>
      </Grid>

      {/* Form Panel */}
      <Grid item xs={12} sm={6} md={6} className="form-panel">
        <Box component="div" className="form-container">
          <Typography component="h1" variant="h4" gutterBottom>
            Create an account
          </Typography>
          <Typography variant="body1" gutterBottom>
            Start your journey with the best collaboration tool.
          </Typography>

          <Grid container spacing={1} sx={{ mb: 2, justifyContent: 'center' }}>
            <Grid item xs={12}>
              <Button fullWidth variant="outlined" startIcon={<GoogleIcon />} onClick={handleGoogleSignup}>
                Sign up with Google
              </Button>
            </Grid>
            <Grid item xs={12}>
              <Button fullWidth variant="outlined" startIcon={<GitHubIcon />} onClick={handleGitHubSignup}>
                Sign up with GitHub
              </Button>
            </Grid>
          </Grid>

          <Divider sx={{ my: 2 }}>OR</Divider>

          {error && <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>}
          <Box component="form" onSubmit={handleSubmit} noValidate>
            <TextField
              margin="normal"
              required
              fullWidth
              id="name"
              label="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              id="email"
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              id="password"
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2, backgroundColor: '#1976d2' }}
            >
              Create Account
            </Button>
            <Grid container justifyContent="center" sx={{ mt: 2 }}>
              <Grid item>
                <RouterLink to="/login" style={{ textDecoration: 'none' }}>
                  <Typography variant="body2">
                    Already have an account? Log in
                  </Typography>
                </RouterLink>
              </Grid>
            </Grid>
          </Box>
        </Box>
      </Grid>
    </Grid>
  );
};

export default RegisterPage;