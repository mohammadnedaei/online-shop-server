/**
 * Quick Supabase Connection Test
 * 
 * This script tests Supabase connection with SSL enabled
 * Run with: node scripts/quick-test-supabase.js
 */

// Set environment variables for testing
process.env.DATABASE_CLIENT = 'postgres';
process.env.DATABASE_HOST = 'aws-1-ap-south-1.pooler.supabase.com';
process.env.DATABASE_PORT = '5432';
process.env.DATABASE_NAME = 'postgres';
process.env.DATABASE_USERNAME = 'postgres.gbhkbpggyuyzdeccwqxg';
process.env.DATABASE_SSL = 'true';
process.env.DATABASE_SSL_REJECT_UNAUTHORIZED = 'false';

// Import the test function
const { testDatabaseConnection } = require('./test-db-connection.js');

async function quickTest() {
  console.log('🚀 Quick Supabase Connection Test\n');
  
  console.log('⚠️  IMPORTANT: This test uses your existing DATABASE_PASSWORD environment variable.');
  console.log('   If the test fails, make sure your .env file has the correct password.\n');
  
  console.log('🔧 Testing with SSL enabled...\n');
  
  // Run the connection test
  await testDatabaseConnection();
  
  console.log('\n💡 If the test fails with "Connection terminated unexpectedly":');
  console.log('1. ✅ Update your .env file with DATABASE_SSL=true');
  console.log('2. ✅ Verify your Supabase password is correct');
  console.log('3. ✅ Check if your Supabase project is active (not paused)');
  console.log('4. ✅ Try using your actual database name instead of "postgres"');
  console.log('5. ✅ Consider using DATABASE_URL connection string instead');
  console.log('');
  console.log('🔗 Get your connection details from: https://supabase.com/dashboard/project/[your-project]/settings/database');
}

// Run the test
if (require.main === module) {
  quickTest().catch(console.error);
}

module.exports = { quickTest };
