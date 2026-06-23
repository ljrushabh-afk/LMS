const jwt = require('jsonwebtoken');

// 🔒 Guard 1: Verify if the user is logged in (Validates JWT)
const protect = async (req, res, next) => {
  try {
    let token;

    // Check if token exists in headers and starts with "Bearer"
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1]; // Extract token from string

      // Verify token authenticity
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Attach user information (id and role) directly to the request object
      req.user = decoded; 
      return next();
    }

    if (!token) {
      return res.status(401).json({ success: false, message: '❌ Access Denied: No token provided.' });
    }
  } catch (error) {
    return res.status(401).json({ success: false, message: '❌ Session expired or invalid token.', error: error.message });
  }
};

// 🛡️ Guard 2: Restrict routes to specific roles (e.g., admin, librarian)
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        message: `🚫 Forbidden: Your role (${req.user?.role || 'Guest'}) does not have permission.` 
      });
    }
    next();
  };
};

module.exports = { protect, authorizeRoles };