import { API_ROUTES } from '../config/endpoints';
const BASE_URL = 'http://localhost:5000';

// Helper to construct full URLs cleanly
const getUrl = (moduleBase, endpoint) => `${BASE_URL}${moduleBase}${endpoint}`;

export const api = {
  // 🔐 1. LOGIN USER
  login: async (credentials) => {
    const res = await fetch(getUrl(API_ROUTES.auth.base, API_ROUTES.auth.login), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Login failed');
    return data;
  },

  // 👤 2. GET USER PROFILE (Used in Dashboard)
  getProfile: async () => {
    const token = localStorage.getItem('token');
    
    const res = await fetch(getUrl(API_ROUTES.auth.base, API_ROUTES.auth.profile), {
      method: 'GET',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': token // Standard token passing middleware expects
      },
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to fetch profile');
    return data.data; // Matches your backend response structure
  }
};