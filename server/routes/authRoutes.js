const express = require('express');
const passport = require('passport');
const { registerUser, loginUser } = require('../controllers/authController');
const generateToken = require('../utils/generateToken');
const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);

router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

router.get(
  '/google/callback',
  passport.authenticate('google', { failureRedirect: '/login', session: false }),
  (req, res) => {
    const token = generateToken(req.user._id);
    const user = req.user;
    res.redirect(`http://localhost:3000/auth/callback?user=${encodeURIComponent(JSON.stringify(user))}&token=${token}`);
  }
);

router.get('/github', passport.authenticate('github', { scope: ['user:email'] }));

router.get(
  '/github/callback',
  passport.authenticate('github', { failureRedirect: '/login', session: false }),
  (req, res) => {
    const token = generateToken(req.user._id);
    const user = req.user;
    res.redirect(`http://localhost:3000/auth/callback?user=${encodeURIComponent(JSON.stringify(user))}&token=${token}`);
  }
);

module.exports = router;