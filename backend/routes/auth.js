// auth.js
const express = require('express');
const router = express.Router();
const authController = require('../controllers/AuthController');
const jwt = require('jsonwebtoken');

// Auth Check Middleware
const verifyToken = (req, res, next) => {
  const token = req.header('Authorization')?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Access denied. No token provided.' });

  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
    req.user = verified;
    next();
  } catch (err) {
    res.status(400).json({ message: 'Invalid token' });
  }
};

// Map routes to AuthController Class functions
router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/forgot-password', authController.forgotPassword);
router.get('/check', verifyToken, authController.dataCheck);

module.exports = router;