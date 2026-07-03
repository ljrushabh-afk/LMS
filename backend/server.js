// require('dotenv').config();
// const express = require('express');
// const mongoose = require('mongoose');
// const cors = require('cors');
// const userRoutes = require('./routes/Users');

// const app = express();
// const PORT = process.env.PORT || 5000;

// // 1. Core Middlewares
// app.use(cors()); // Allows your React/Vite frontend to talk to this backend
// app.use(express.json()); // Parses incoming JSON requests

// // 2. Connect to MongoDB
// async function connectDatabase() {
//   try {
//     // Falls back to local URI if process.env.MONGO_URI isn't loaded yet
//     const dbUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/lms_database';
//     await mongoose.connect(dbUri);
//     console.log('🚀 [Database] Successfully connected to MongoDB!');
//   } catch (err) {
//     console.error('❌ [Database] Connection error failed to initialize:', err.message);
//     process.exit(1); 
//   }
// }
// connectDatabase();

// // 3. Mount Modular Routes
// // This maps your register, login, and profile routes under /api/users
// app.use('/api/users', userRoutes);

// // 4. Base Landing Route (For verification in the browser)
// app.get('/', (req, res) => {
//   res.send(`
//     <div style="font-family: sans-serif; text-align: center; margin-top: 50px;">
//       <h1>⚡ LMS Backend API Service</h1>
//       <p>Status: 🟢 Operational</p>
//       <p>Auth Endpoints Live at: <code>http://localhost:${PORT}/api/users/register</code></p>
//     </div>
//   `);
// });

// // 5. Start Application Listener
// app.listen(PORT, () => {
//   console.log(`\n=========================================`);
//   console.log(`⚡ [Server] Live and listening on port ${PORT}`);
//   console.log(`🔗 [Localhost] View backend at: http://localhost:${PORT}`);
//   console.log(`=========================================\n`);
// });

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const userRoutes = require('./routes/Users'); // Ensured name consistency
const { API_ROUTES } = require('./config/endpoints'); // 🛠️ Import our central endpoint configuration

const app = express();
const PORT = process.env.PORT || 5000;

// 1. Core Middlewares
app.use(cors()); 
app.use(express.json()); 

// 2. Connect to MongoDB
async function connectDatabase() {
  try {
    const dbUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/LMS';
    await mongoose.connect(dbUri);
    console.log('🚀 [Database] Successfully connected to MongoDB!');
  } catch (err) {
    console.error('❌ [Database] Connection error failed to initialize:', err.message);
    process.exit(1); 
  }
}
connectDatabase();

// 3. Mount Modular Routes
// 🛠️ FIXED: Dynamically binds using the base path ('/api/users') defined in your central file
app.use(API_ROUTES.auth.base, userRoutes);

// 4. Base Landing Route (For verification in the browser)
app.get('/', (req, res) => {
  res.send(`
    <div style="font-family: sans-serif; text-align: center; margin-top: 50px;">
      <h1>⚡ LMS Backend API Service</h1>
      <p>Status: 🟢 Operational</p>
      <p>Auth Endpoints Live at: <code>http://localhost:${PORT}${API_ROUTES.auth.base}${API_ROUTES.auth.register}</code></p>
    </div>
  `);
});

// 5. Start Application Listener
app.listen(PORT, () => {
  console.log(`\n=========================================`);
  console.log(`⚡ [Server] Live and listening on port ${PORT}`);
  console.log(`🔗 [Localhost] View backend at: http://localhost:${PORT}`);
  console.log(`=========================================\n`);
});