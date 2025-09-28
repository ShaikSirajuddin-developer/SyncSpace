import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, CircularProgress, Typography } from '@mui/material';

const AuthCallback = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const userParam = params.get('user');
    const tokenParam = params.get('token'); // Also get the token

    if (userParam && tokenParam) {
      try {
        // The user data from the URL needs to be combined with the token
        const userObject = JSON.parse(decodeURIComponent(userParam));
        const userInfo = {
            ...userObject,
            token: tokenParam
        };

        localStorage.setItem('userInfo', JSON.stringify(userInfo));
        
        // THE FIX: Force a hard reload to the dashboard
        window.location.href = '/dashboard';
      } catch (error) {
        console.error("Failed to parse user data from URL", error);
        navigate('/login');
      }
    } else {
      console.error("Auth callback called without user data or token.");
      navigate('/login');
    }
  }, [navigate]);

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
      }}
    >
      <CircularProgress />
      <Typography sx={{ mt: 2 }}>Finalizing login...</Typography>
    </Box>
  );
};

export default AuthCallback;