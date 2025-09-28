import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Button,
  Container,
  Typography,
  Grid,
  AppBar,
  Toolbar,
} from '@mui/material';
import CollaborationIcon from '@mui/icons-material/Group';
import DocumentIcon from '@mui/icons-material/Article';
import SecureIcon from '@mui/icons-material/Security';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import GitHubIcon from '@mui/icons-material/GitHub';
import EmailIcon from '@mui/icons-material/Email';
import './LandingPage.css';

const heroImageUrl =
  'https://images.unsplash.com/photo-1543269865-cbf427effbad?q=80&w=2070';

const reviews = [
  {
    name: 'Jane Doe',
    role: 'Project Manager',
    avatar: 'https://i.pravatar.cc/150?img=1',
    quote:
      'SyncSpace has revolutionized how our team collaborates. The real-time document editing is a game-changer!',
  },
  {
    name: 'John Smith',
    role: 'Software Engineer',
    avatar: 'https://i.pravatar.cc/150?img=3',
    quote:
      'An essential tool for any remote team. The workspace organization is intuitive and keeps everything in one place.',
  },
  {
    name: 'Emily White',
    role: 'UX Designer',
    avatar: 'https://i.pravatar.cc/150?img=5',
    quote:
      'Finally, a collaboration tool that is both powerful and beautiful. The user interface is clean and easy to navigate.',
  },
];

const LandingPage = () => {
  return (
    <Box>
      {/* Transparent AppBar */}
      <AppBar
        position="absolute"
        elevation={0}
        sx={{
          background: 'transparent',
          boxShadow: 'none',
          p: 2,
        }}
      >
        <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
          {/* Logo + Text */}
          <RouterLink
            to="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              textDecoration: 'none',
              color: 'white',
            }}
          >
            <Box
              sx={{
                width: 40,
                height: 40,
                backgroundColor: '#1976d2',
                borderRadius: '50%',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                fontWeight: 'bold',
                color: 'white',
                mr: 1.5,
              }}
            >
              S
            </Box>
            <Typography variant="h6" fontWeight="bold">
              SyncSpace
            </Typography>
          </RouterLink>

          {/* Login + Sign Up */}
          <Box>
            <Button
              component={RouterLink}
              to="/login"
              color="inherit"
              sx={{ color: 'white', mr: 2 }}
            >
              Login
            </Button>
            <Button
              component={RouterLink}
              to="/register"
              variant="contained"
              sx={{
                backgroundColor: '#1976d2',
                borderRadius: 2,
                textTransform: 'none',
                px: 3,
              }}
            >
              Sign Up
            </Button>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Hero Section */}
      <Box
        className="landing-hero"
        sx={{
          position: 'relative',
          height: '90vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          backgroundImage: `url(${heroImageUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            bgcolor: 'rgba(0,0,0,0.55)',
          }}
        />
        <Container
          maxWidth="md"
          sx={{ position: 'relative', zIndex: 2, textAlign: 'center' }}
        >
          <Typography variant="h2" fontWeight="bold" gutterBottom>
            Collaborate Without Limits
          </Typography>
          <Typography variant="h6" sx={{ mb: 4 }}>
            SyncSpace is your all-in-one platform for seamless teamwork,
            real-time editing, and secure collaboration.
          </Typography>
          <Button
            component={RouterLink}
            to="/register"
            variant="contained"
            size="large"
            sx={{
              backgroundColor: '#1976d2',
              borderRadius: 2,
              px: 4,
              py: 1.5,
              fontSize: '1rem',
              fontWeight: '600',
            }}
          >
            Get Started for Free
          </Button>
        </Container>
      </Box>

      {/* Features Section */}
<Container maxWidth="lg" className="features-section" sx={{ py: 8 }}>
  <Typography
    variant="h4"
    component="h2"
    gutterBottom
    textAlign="center"
    fontWeight="bold"
  >
    Everything You Need in One Space
  </Typography>

  <Grid
    container
    spacing={4}
    sx={{ mt: 4, justifyContent: 'center' }}
  >
    <Grid item xs={12} sm={6} md={4}>
      <Box
        sx={{
          textAlign: 'center',
          p: 4,
          borderRadius: 3,
          backgroundColor: '#fff',
          boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
          transition: '0.3s',
          '&:hover': {
            transform: 'translateY(-6px)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
          },
        }}
      >
        <Box
          sx={{
            width: 80,
            height: 80,
            borderRadius: '50%',
            backgroundColor: '#e3f2fd',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            mx: 'auto',
            mb: 2,
          }}
        >
          <CollaborationIcon sx={{ fontSize: 40, color: '#1976d2' }} />
        </Box>
        <Typography variant="h6" gutterBottom fontWeight="600">
          Seamless Collaboration
        </Typography>
        <Typography color="text.secondary">
          Create workspaces, manage boards, and keep your team in sync with our
          intuitive project management tools.
        </Typography>
      </Box>
    </Grid>

    <Grid item xs={12} sm={6} md={4}>
      <Box
        sx={{
          textAlign: 'center',
          p: 4,
          borderRadius: 3,
          backgroundColor: '#fff',
          boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
          transition: '0.3s',
          '&:hover': {
            transform: 'translateY(-6px)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
          },
        }}
      >
        <Box
          sx={{
            width: 80,
            height: 80,
            borderRadius: '50%',
            backgroundColor: '#f3e5f5',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            mx: 'auto',
            mb: 2,
          }}
        >
          <DocumentIcon sx={{ fontSize: 40, color: '#9c27b0' }} />
        </Box>
        <Typography variant="h6" gutterBottom fontWeight="600">
          Real-Time Document Editing
        </Typography>
        <Typography color="text.secondary">
          Co-author documents in real-time, with changes saved instantly. Say
          goodbye to version control headaches.
        </Typography>
      </Box>
    </Grid>

    <Grid item xs={12} sm={6} md={4}>
      <Box
        sx={{
          textAlign: 'center',
          p: 4,
          borderRadius: 3,
          backgroundColor: '#fff',
          boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
          transition: '0.3s',
          '&:hover': {
            transform: 'translateY(-6px)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
          },
        }}
      >
        <Box
          sx={{
            width: 80,
            height: 80,
            borderRadius: '50%',
            backgroundColor: '#e8f5e9',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            mx: 'auto',
            mb: 2,
          }}
        >
          <SecureIcon sx={{ fontSize: 40, color: '#2e7d32' }} />
        </Box>
        <Typography variant="h6" gutterBottom fontWeight="600">
          Secure & Reliable
        </Typography>
        <Typography color="text.secondary">
          Your data is safe with us. We use industry-standard security to
          protect your workspaces and documents.
        </Typography>
      </Box>
    </Grid>
  </Grid>
</Container>


      {/* Reviews Section */}
      <Box className="reviews-section">
        <Container maxWidth="lg">
          <Typography variant="h4" component="h2" gutterBottom>
            Loved by Teams Worldwide
          </Typography>
          <Grid container spacing={4} sx={{ mt: 4 }} justifyContent="center">
            {reviews.map((review, index) => (
              <Grid item xs={12} sm={6} md={4} key={index}>
                <Box className="review-card">
                  <img
                    src={review.avatar}
                    alt={review.name}
                    className="review-avatar"
                  />
                  <Typography className="review-text">
                    "{review.quote}"
                  </Typography>
                  <Typography className="review-author">
                    - {review.name}, {review.role}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Footer */}
      <Box className="footer">
        <Container maxWidth="lg">
          <Typography variant="h6" gutterBottom>
            Contact Us
          </Typography>
          <Box className="social-icons" sx={{ my: 2 }}>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer">
              <LinkedInIcon />
            </a>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer">
              <GitHubIcon />
            </a>
            <a href="mailto:contact@syncspace.com">
              <EmailIcon />
            </a>
          </Box>
          <Box className="footer-links" sx={{ my: 2 }}>
            <RouterLink to="/privacy">Privacy Policy</RouterLink>
            <RouterLink to="/terms">Terms & Conditions</RouterLink>
          </Box>
          <Typography variant="body2">
            © {new Date().getFullYear()} SyncSpace. All rights reserved.
          </Typography>
        </Container>
      </Box>
    </Box>
  );
};

export default LandingPage;
