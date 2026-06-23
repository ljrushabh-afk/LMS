const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/Users');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const FILENAME = 'routes/userRoutes.js';

// Reusable Logger Helper
const logError = (filename, endpoint, error) => {
  console.error("\n=================== 💥 SERVER ERROR LOG ===================");
  console.error(`📅 TIME     : ${new Date().toLocaleString()}`);
  console.error(`📁 FILE     : ${filename}`);
  console.error(`🛣️  ENDPOINT : ${endpoint}`);
  console.error(`❌ MESSAGE  : ${error.message || error}`);
  if (error.stack) {
    console.error(`📍 STACK    : ${error.stack.split('\n')[1].trim()}`);
  }
  console.error("===========================================================\n");
};

// @route   POST /api/users/register
// @desc    Register a new user (Admin, Librarian, or Student)
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: '❌ Email is already registered.' });
    }

    // Securely hash the plain-text password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user documents in MongoDB
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || 'student' // Defaults to student if no role specified
    });

    res.status(201).json({
      success: true,
      message: '🎉 User created successfully!',
      data: { id: newUser._id, name: newUser.name, role: newUser.role }
    });
  } catch (error) {
    logError(FILENAME, 'POST /register', error);
    res.status(500).json({ success: false, message: '💥 Registration error', error: error.message });
  }
});

// @route   POST /api/users/login
// @desc    Authenticate User & Get Token
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ success: false, message: '❌ Invalid email or password.' });
    }

    // Match password hash
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: '❌ Invalid email or password.' });
    }

    // Generate JWT token packing the ID and Role inside payload
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );

    res.status(200).json({
      success: true,
      message: `👋 Welcome back, ${user.name}!`,
      token: `Bearer ${token}`,
      role: user.role
    });
  } catch (error) {
    logError(FILENAME, 'POST /login', error);
    res.status(500).json({ success: false, message: '💥 Login execution error', error: error.message });
  }
});

// @route   GET /api/users/profile
// @desc    Get current user profile (Protected route test)
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password'); // Exclude password from fetch
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    logError(FILENAME, 'GET /profile', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;