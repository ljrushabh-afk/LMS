// backend/config/endpoints.js

const API_ROUTES = {
  auth: {
    base: '/api/users',
    register: '/register',
    login: '/login',
    profile: '/profile',
    // profile: '/profile',     // Acts as your auth/me
    list: '/list',           // 🛠️ Added
    forgotPassword: '/forgot-password' // 🛠️ Added
  }
};

// 🛠️ Use CommonJS export so server.js can read it using require()
module.exports = { API_ROUTES };