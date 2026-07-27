require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const Category = require('../models/Category');
const Skill = require('../models/Skill');
const Booking = require('../models/Booking');
const Session = require('../models/Session');
const Review = require('../models/Review');
const Report = require('../models/Report');

const PORT = 5000;
const BASE_URL = `http://localhost:${PORT}/api`;

async function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function runTests() {
  console.log('🚀 Starting SkillSwap Automated Integration Tests...\n');

  try {
    // 1. Connect to Database directly for OTP lookups & cleaning
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/skillswap');
    console.log('✅ Connected to MongoDB for test verification.');

    // Clean previous test records
    await User.deleteMany({ email: { $in: ['student_test@example.com', 'teacher_test@example.com', 'admin_test@example.com'] } });
    await Category.deleteMany({ name: { $in: ['Test Programming', 'Test Graphics'] } });
    await Report.deleteMany({});
    console.log('🧹 Cleaned existing test database records.\n');

    // 2. Seed a test Category
    const category = await Category.create({
      name: 'Test Programming',
      description: 'A category created for integration testing'
    });
    console.log(`📂 Seeded test Category: "${category.name}" (ID: ${category._id})`);

    // 3. Create Admin User (pre-verified for admin actions)
    const admin = await User.create({
      name: 'Test Admin',
      username: 'test_admin',
      email: 'admin_test@example.com',
      password: 'password123',
      role: 'admin',
      status: 'active',
      emailVerified: true
    });
    console.log(`👤 Created Test Admin account: "${admin.username}"`);

    // 4. Test Student Signup
    console.log('\n--- Test Phase: User Signup ---');
    const signupRes = await fetch(`${BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Student',
        username: 'test_student',
        email: 'student_test@example.com',
        password: 'password123',
        role: 'student'
      })
    });
    const signupData = await signupRes.json();
    console.log('Signup Response status:', signupRes.status);
    console.log('Signup Response body:', signupData);

    if (!signupData.success) {
      throw new Error('Signup API failed');
    }

    // 5. Test Teacher Signup
    const teacherSignupRes = await fetch(`${BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Teacher',
        username: 'test_teacher',
        email: 'teacher_test@example.com',
        password: 'password123',
        role: 'student' // signup as student then gets promoted or registers
      })
    });
    await teacherSignupRes.json();

    // 6. OTP Verification (Query OTP directly from DB to verify email)
    console.log('\n--- Test Phase: Email OTP Verification ---');
    const dbStudent = await User.findOne({ email: 'student_test@example.com' });
    const dbTeacher = await User.findOne({ email: 'teacher_test@example.com' });

    console.log(`Found OTP for Student in DB: ${dbStudent.verificationOTP}`);
    console.log(`Found OTP for Teacher in DB: ${dbTeacher.verificationOTP}`);

    const verifyStudentRes = await fetch(`${BASE_URL}/auth/verify-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'student_test@example.com',
        otp: dbStudent.verificationOTP
      })
    });
    const verifyStudentData = await verifyStudentRes.json();
    console.log('Student Verify Response status:', verifyStudentRes.status);
    console.log('Student token returned:', verifyStudentData.token ? 'Present' : 'Missing');

    if (!verifyStudentData.success) {
      throw new Error('Email verification failed for Student');
    }

    // Verify Teacher
    await fetch(`${BASE_URL}/auth/verify-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'teacher_test@example.com',
        otp: dbTeacher.verificationOTP
      })
    });

    // 7. Login Student
    console.log('\n--- Test Phase: User Login ---');
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        emailOrUsername: 'student_test@example.com',
        password: 'password123',
        rememberMe: true
      })
    });
    const loginData = await loginRes.json();
    console.log('Student Login Status:', loginRes.status);
    const studentToken = loginData.token;

    // Login Teacher
    const loginTeacherRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        emailOrUsername: 'teacher_test@example.com',
        password: 'password123'
      })
    });
    const loginTeacherData = await loginTeacherRes.json();
    const teacherToken = loginTeacherData.token;

    // Login Admin
    const loginAdminRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        emailOrUsername: 'admin_test@example.com',
        password: 'password123'
      })
    });
    const loginAdminData = await loginAdminRes.json();
    const adminToken = loginAdminData.token;

    console.log('✅ Acquired tokens for Student, Teacher, and Admin users.');

    // 8. Teacher Registers a Skill (Pending Status)
    console.log('\n--- Test Phase: Skill Listing Registration ---');
    const skillRes = await fetch(`${BASE_URL}/skills`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${teacherToken}`
      },
      body: JSON.stringify({
        title: 'Learn MERN Web App Building',
        description: 'Comprehensive 1-on-1 tutoring sessions to master MongoDB, Express, React, and Node.js.',
        category: category._id.toString(),
        experienceLevel: 'intermediate',
        language: 'English',
        availability: 'Weekends 10:00 - 15:00'
      })
    });
    const skillData = await skillRes.json();
    console.log('Skill Creation Response:', skillData);
    if (!skillData.success) {
      throw new Error('Skill creation failed');
    }
    const skillId = skillData.skill._id;

    // 9. Admin Approves Skill
    console.log('\n--- Test Phase: Admin Skill Approval ---');
    const approveRes = await fetch(`${BASE_URL}/admin/skills/${skillId}/approve`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${adminToken}`
      }
    });
    const approveData = await approveRes.json();
    console.log('Skill Approval Response:', approveData);
    if (!approveData.success) {
      throw new Error('Skill approval by Admin failed');
    }

    // 10. Student Books a Session
    console.log('\n--- Test Phase: Session Booking ---');
    const bookingRes = await fetch(`${BASE_URL}/bookings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${studentToken}`
      },
      body: JSON.stringify({
        skillId,
        date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0], // tomorrow
        timeSlot: {
          start: '10:00',
          end: '11:00'
        }
      })
    });
    const bookingData = await bookingRes.json();
    console.log('Booking Creation Response:', bookingData);
    if (!bookingData.success) {
      throw new Error('Booking creation failed');
    }
    const bookingId = bookingData.booking._id;

    // 11. Teacher Accepts the Booking Request
    console.log('\n--- Test Phase: Booking Request Acceptance ---');
    const acceptRes = await fetch(`${BASE_URL}/bookings/${bookingId}/accept`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${teacherToken}`
      }
    });
    const acceptData = await acceptRes.json();
    console.log('Booking Acceptance Response:', acceptData);
    if (!acceptData.success) {
      throw new Error('Booking acceptance by Teacher failed');
    }

    // 12. Student Submits a Review (and rates Teacher)
    console.log('\n--- Test Phase: Reviews Aggregation ---');
    const reviewRes = await fetch(`${BASE_URL}/reviews`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${studentToken}`
      },
      body: JSON.stringify({
        bookingId,
        rating: 5,
        reviewText: 'Incredible lesson! The teacher is exceptionally knowledgeable.',
        type: 'teacher_rating'
      })
    });
    const reviewData = await reviewRes.json();
    console.log('Review Submission Response:', reviewData);
    if (!reviewData.success) {
      throw new Error('Review submission failed');
    }

    // 13. Verify rating was recalculated on User & Skill
    const updatedTeacher = await User.findOne({ email: 'teacher_test@example.com' });
    const updatedSkill = await Skill.findById(skillId);
    console.log('\n🎯 Final Ratings Verification:');
    console.log(`Teacher averageRating: ${updatedTeacher.averageRating} (Reviews: ${updatedTeacher.totalReviews})`);
    console.log(`Skill averageRating: ${updatedSkill.averageRating} (Reviews: ${updatedSkill.totalReviews})`);

    if (updatedTeacher.averageRating !== 5 || updatedSkill.averageRating !== 5) {
      throw new Error('Ratings recalculation logic failed');
    }

    console.log('\n🌟 ALL INTEGRATION TESTS PASSED SUCCESSFULLY! 🌟');
    process.exit(0);

  } catch (error) {
    console.error('\n❌ INTEGRATION TEST FAILED:', error.message);
    process.exit(1);
  }
}

// Check if mongoose is already running, wait slightly for express server
setTimeout(() => {
  runTests();
}, 2000);
