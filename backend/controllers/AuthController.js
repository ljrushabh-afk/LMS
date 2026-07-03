const User = require('../models/User');
const Role = require('../models/Role');
const UserRole = require('../models/UserRole');
const jwt = require('jsonwebtoken');

class AuthController {
  // 1. User Registration (Helper to set up users with roles)
  async register(req, res) {
    try {
      const { email, password, department, institute, gender, semester, roleName } = req.body;
      
      let user = await User.findOne({ email });
      if (user) return res.status(400).json({ message: 'User already exists' });

      user = new User({ email, password, department, institute, gender, semester });
      await user.save();

      const role = await Role.findOne({ name: roleName || 'student' });
      if (!role) return res.status(404).json({ message: 'Role not found' });

      const userRole = new UserRole({ userId: user._id, roleId: role._id });
      await userRole.save();

      res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // 2. Login Logic
  async login(req, res) {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email });
      if (!user) return res.status(400).json({ message: 'Invalid credentials' });

      const isMatch = await user.comparePassword(password);
      if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

      // Fetch user roles
      const userRoles = await UserRole.find({ userId: user._id }).populate('roleId');
      const roles = userRoles.map(ur => ur.roleId.name);

      const token = jwt.sign(
        { id: user._id, roles }, 
        process.env.JWT_SECRET || 'fallback_secret', 
        { expiresIn: '1d' }
      );

      res.json({
        token,
        user: { id: user._id, email: user.email, department: user.department, roles }
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // 3. Check / Validate Existing Token Data
  async dataCheck(req, res) {
    try {
      const user = await User.findById(req.user.id).select('-password');
      const userRoles = await UserRole.find({ userId: user._id }).populate('roleId');
      const roles = userRoles.map(ur => ur.roleId.name);
      
      res.json({ user, roles });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  // 4. Mock Forgot Password Entry
  async forgotPassword(req, res) {
    try {
      const { email } = req.body;
      const user = await User.findOne({ email });
      if (!user) return res.status(404).json({ message: 'Email not found' });

      // Implement your node-mailer or token generation strategy here
      res.json({ message: 'Password reset link dispatched to your email' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new AuthController();