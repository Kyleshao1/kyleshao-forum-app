const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// @route   GET api/users/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', (req, res) => {
  try {
    const token = req.header('x-auth-token');
    if (!token) {
      return res.status(401).json({ msg: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default_secret');
    const userId = decoded.userId;

    User.findById(userId)
      .select('-password')
      .then(user => {
        if (!user) {
          return res.status(404).json({ msg: 'User not found' });
        }
        res.json(user);
      })
      .catch(err => {
        console.error(err.message);
        res.status(500).json({ msg: 'Server error' });
      });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;