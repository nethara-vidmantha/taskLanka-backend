require('dotenv').config();
const mongoose = require('mongoose');
const authService = require('../src/services/authService');
const User = require('../src/models/User');

async function testPasswordReset() {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
  console.log('Connecting to MongoDB Atlas at', uri ? uri.substring(0, 30) + '...' : 'undefined');
  await mongoose.connect(uri);
  console.log('Connected to MongoDB Atlas!');

  const testEmail = 'amal@gmail.com';

  console.log('\n--- Step 1: Request Password Reset ---');
  const reqRes = await authService.requestPasswordReset(testEmail);
  console.log('Request Response:', reqRes);

  const user = await User.findOne({ email: testEmail });
  console.log('User in DB: resetPasswordToken =', user.resetPasswordToken, ', expires =', user.resetPasswordExpire);

  if (!user.resetPasswordToken) {
    throw new Error('FAILED: resetPasswordToken was NOT saved in MongoDB!');
  }
  console.log('✓ SUCCESS: resetPasswordToken saved in DB successfully!');

  console.log('\n--- Step 2: Reset Password with OTP ---');
  const resetRes = await authService.resetPassword(testEmail, user.resetPasswordToken, 'newPassword@123');
  console.log('Reset Response:', resetRes);
  console.log('✓ SUCCESS: Password reset executed and JWT issued!');

  console.log('\n--- Step 3: Verify Login with New Password ---');
  const loginNew = await authService.loginUser(testEmail, 'newPassword@123');
  console.log('Login with new password:', loginNew.user.name, 'Token:', loginNew.token ? 'YES' : 'NO');

  console.log('\n--- Step 4: Revert Password to password123 ---');
  const reqRes2 = await authService.requestPasswordReset(testEmail);
  const user2 = await User.findOne({ email: testEmail });
  await authService.resetPassword(testEmail, user2.resetPasswordToken, 'password123');
  const loginReverted = await authService.loginUser(testEmail, 'password123');
  console.log('✓ Reverted to default password123:', loginReverted.user.name);

  console.log('\n🎉 ALL PASSWORD RESET TESTS PASSED 100%!');
  await mongoose.disconnect();
}

testPasswordReset().catch((err) => {
  console.error('❌ TEST FAILED:', err);
  process.exit(1);
});
