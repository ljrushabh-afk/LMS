const path = require('path');
const mongoose = require('mongoose');

// 1. Force load the .env file from the absolute directory where seed.js lives
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

// 2. Absolute Path Imports to guarantee Node finds your modules 
const connectDB = require(path.resolve(__dirname, './config/db'));
const User = require(path.resolve(__dirname, './models/Users'));
const Role = require(path.resolve(__dirname, './models/Role'));
const UserRole = require(path.resolve(__dirname, './models/UserRole'));

async function seedDatabase() {
  try {
    // 3. Fallback Connection Security Check
    // If your config/db.js fails due to process.env.MONGO_URI being undefined, 
    // we step in and connect explicitly to make sure your admin is built!
    const fallbackUri = "mongodb://127.0.0.1:27017/LMS"; 
    const uri = process.env.MONGO_URI || fallbackUri;
    
    if (!process.env.MONGO_URI) {
      console.log(`⚠️  process.env.MONGO_URI was undefined. Using terminal fallback: ${fallbackUri}`);
      await mongoose.connect(uri);
      console.log('MongoDB Connected via fallback connection.');
    } else {
      await connectDB();
    }

    console.log('🌱 Starting database seeding...');

    // 4. Seed Roles (admin, librarian, student)
    const roles = ['admin', 'librarian', 'student'];
    const roleDocs = {};
    
    for (const name of roles) {
      roleDocs[name] = await Role.findOneAndUpdate(
        { name },
        { name },
        { upsert: true, new: true }
      );
    }
    console.log('✅ Roles initialized.');

    // 5. Seed Admin User
    const adminEmail = 'admin@university.com';
    let admin = await User.findOne({ email: adminEmail });

    if (!admin) {
      admin = new User({
        email: adminEmail,
        password: 'AdminPassword123', // Will be hashed automatically by your pre-save hook
        department: 'Administration',
        institute: 'L J University',
        gender: 'Male',
        semester: 0
      });
      await admin.save();

      // 6. Create the UserRole relationship mapping
      await UserRole.findOneAndUpdate(
        { userId: admin._id, roleId: roleDocs['admin']._id },
        { userId: admin._id, roleId: roleDocs['admin']._id },
        { upsert: true }
      );

      console.log('█████████████████████████████████████████');
      console.log('✅ First Admin created successfully!');
      console.log(`📧 Email: ${adminEmail}`);
      console.log(`🔑 Password: AdminPassword123`);
      console.log('█████████████████████████████████████████');
    } else {
      console.log('ℹ️ Admin user already exists in the database.');
    }

  } catch (error) {
    console.error('❌ Seeding failed with error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB safely.');
    process.exit(0);
  }
}

seedDatabase();