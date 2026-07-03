const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/Users');
const Role = require('../models/Role');
const UserRole = require('../models/UserRole');
const { protect } = require('../middleware/authMiddleware'); 

const FILENAME = 'routes/userRoutes.js';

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

// 📌 POST /api/users/register -> Registers a new user, checks system roles, and saves their identity mapping.
router.post('/register', async (req, res) => {
  try {
    const { email, password, department, institute, gender, semester, roleName } = req.body;

    // 1. Verify existence
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: '❌ Email is already registered.' });
    }

    // 2. Check if targeted systemic role exists ('admin', 'librarian', 'student')
    const targetRole = roleName || 'student';
    const roleDoc = await Role.findOne({ name: targetRole });
    if (!roleDoc) {
      return res.status(404).json({ success: false, message: `❌ System Role '${targetRole}' not found.` });
    }

    // 3. Create user document
    const newUser = new User({ email, password, department, institute, gender, semester });
    await newUser.save();

    // 4. Map user identity to selected user role reference
    await UserRole.create({ userId: newUser._id, roleId: roleDoc._id });

    res.status(201).json({
      success: true,
      message: '🎉 User registered successfully!',
      data: { id: newUser._id, email: newUser.email, assignedRole: targetRole }
    });
  } catch (error) {
    logError(FILENAME, 'POST /api/users/register', error);
    res.status(500).json({ success: false, message: '💥 Registration error', error: error.message });
  }
});

// 📌 POST /api/users/login -> Validates user credentials, aggregates assigned roles, and issues a Bearer JWT.
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // 🛠️ DEBUG LOG 1: Look at exactly what the frontend sent
    console.log(`🔎 LOGIN ATTEMPT: Email received is "${email}" and Password length is ${password?.length}`);

    const user = await User.findOne({ email });
    if (!user) {
      console.log(`❌ DEBUG: No user document found in MongoDB for email: ${email}`);
      return res.status(400).json({ success: false, message: '❌ Invalid email or password.' });
    }

    // 🛠️ DEBUG LOG 2: Inspect what string is sitting in the database field
    console.log(`📋 DEBUG: Found user document. Password field in DB looks like: "${user.password}"`);

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      console.log(`❌ DEBUG: Bcrypt comparison failed. The plain text password did not match the hash.`);
      return res.status(400).json({ success: false, message: '❌ Invalid email or password.' });
    }

    const explicitRoles = await UserRole.find({ userId: user._id }).populate('roleId');
    const roleNames = explicitRoles.map(ur => ur.roleId?.name).filter(Boolean); 

    const token = jwt.sign(
      { id: user._id, roles: roleNames },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );

    res.status(200).json({ success: true, message: `👋 Welcome back!`, token: `Bearer ${token}`, roles: roleNames });
  } catch (error) {
    logError(FILENAME, 'POST /api/users/login', error);
    res.status(500).json({ success: false, message: '💥 Login execution error', error: error.message });
  }
});
// 📌 GET /api/users/profile -> Authenticates the user via token validation middleware and returns profile data.
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    const explicitRoles = await UserRole.find({ userId: req.user.id }).populate('roleId');
    
    const roleNames = explicitRoles
      .map(ur => ur.roleId?.name)
      .filter(Boolean);

    res.status(200).json({ success: true, data: { user, roles: roleNames } });
  } catch (error) {
    logError(FILENAME, 'GET /api/users/profile', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ==========================================
// 🔥 NEW ENDPOINTS ADDED BELOW
// ==========================================

// 📌 GET /api/users/list -> Returns a list of all registered users (Admin/Staff view)
router.get('/list', protect, async (req, res) => {
  try {
    // Optional: You can check req.user.roles here to make sure only 'admin' gets past!
    
    const users = await User.find({}).select('-password'); // Fetch all, hide password hashes
    
    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    logError(FILENAME, 'GET /api/users/list', error);
    res.status(500).json({ success: false, message: '💥 Failed to fetch users list' });
  }
});

// 📌 POST /api/users/forgot-password -> Initiates recovery flow
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      // Security Tip: Standard practice is to return 200 even if email doesn't exist 
      // so attackers can't fish for valid emails.
      return res.status(200).json({ success: true, message: '📩 If that email exists, a reset link has been generated.' });
    }

    // 🛠️ Coming soon: Generate temporary reset token, save to user model, send email.
    // For now, we return a success confirmation.
    console.log(`🔑 PASSWORD RESET REQUESTED FOR: ${email}`);

    res.status(200).json({ 
      success: true, 
      message: '📩 Password reset sequence initiated successfully.' 
    });
  } catch (error) {
    logError(FILENAME, 'POST /api/users/forgot-password', error);
    res.status(500).json({ success: false, message: '💥 Forgot password process failed' });
  }
});

module.exports = router;