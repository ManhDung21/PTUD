/**
 * Test MongoDB Connection
 * Kiểm tra kết nối MongoDB Atlas
 */

require('dotenv').config();
const mongoose = require('mongoose');

console.log('🔍 Testing MongoDB Connection...\n');

// Lấy URI từ .env
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('❌ Error: MONGODB_URI not found in .env file');
  console.log('\n📝 Please add MONGODB_URI to your .env file:');
  console.log('MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database\n');
  process.exit(1);
}

// Ẩn password trong log
const safeUri = MONGODB_URI.replace(/:[^:@]+@/, ':****@');
console.log('📍 Connecting to:', safeUri);
console.log('⏳ Please wait...\n');

// Kết nối
mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 10000 // 10 seconds timeout
})
.then(() => {
  console.log('✅ SUCCESS! MongoDB connected successfully!\n');
  console.log('📊 Connection Details:');
  console.log('  - Host:', mongoose.connection.host);
  console.log('  - Database:', mongoose.connection.name);
  console.log('  - Ready State:', mongoose.connection.readyState === 1 ? 'Connected' : 'Not Connected');
  console.log('\n🎉 Your MongoDB Atlas is ready to use!');
  console.log('\n📝 Next steps:');
  console.log('  1. Run: npm start');
  console.log('  2. Open: http://localhost:5000');
  console.log('  3. Test API endpoints\n');
  
  // Đóng kết nối
  mongoose.connection.close();
  process.exit(0);
})
.catch((error) => {
  console.error('❌ FAILED! Could not connect to MongoDB\n');
  console.error('Error:', error.message);
  console.log('\n🔧 Troubleshooting:');
  
  if (error.message.includes('authentication failed')) {
    console.log('  ❌ Authentication Error:');
    console.log('     - Check username and password in connection string');
    console.log('     - Make sure password is URL-encoded (no special characters)');
    console.log('     - Verify user exists in Database Access');
  } else if (error.message.includes('ENOTFOUND') || error.message.includes('getaddrinfo')) {
    console.log('  ❌ Network Error:');
    console.log('     - Check your internet connection');
    console.log('     - Verify cluster URL is correct');
    console.log('     - Make sure cluster is running (not paused)');
  } else if (error.message.includes('IP') || error.message.includes('not allowed')) {
    console.log('  ❌ IP Whitelist Error:');
    console.log('     - Go to Network Access in MongoDB Atlas');
    console.log('     - Add your IP or use 0.0.0.0/0 (allow all)');
  } else {
    console.log('  ❌ Unknown Error:');
    console.log('     - Check MONGODB_URI format in .env');
    console.log('     - Make sure .env file exists');
    console.log('     - Try regenerating connection string from Atlas');
  }
  
  console.log('\n📚 Need help? Check:');
  console.log('  - BAT_DAU_TU_DAY.md');
  console.log('  - MongoDB Atlas docs: https://docs.atlas.mongodb.com/');
  console.log('');
  
  process.exit(1);
});

// Timeout sau 15 giây
setTimeout(() => {
  console.error('\n⏱️  Connection timeout (15 seconds)');
  console.log('Please check your internet connection and MongoDB Atlas status\n');
  process.exit(1);
}, 15000);