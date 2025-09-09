/**
 * Supabase Setup Helper
 * 
 * This script helps you configure environment variables for Supabase
 * Run with: node scripts/setup-supabase.js
 */

const fs = require('fs');
const path = require('path');

function generateRandomString(length = 32) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function createEnvFile() {
  console.log('🚀 Setting up Supabase Environment Configuration\n');

  const envPath = path.join(process.cwd(), '.env');
  
  if (fs.existsSync(envPath)) {
    console.log('⚠️  .env file already exists. Please update it manually with the configuration below:\n');
  } else {
    console.log('📝 Creating .env file...\n');
  }

  const envContent = `# Environment Configuration
NODE_ENV=development

# Database Configuration for Supabase
DATABASE_CLIENT=postgres
DATABASE_HOST=aws-1-ap-south-1.pooler.supabase.com
DATABASE_PORT=5432
DATABASE_NAME=postgres
DATABASE_USERNAME=postgres.gbhkbpggyuyzdeccwqxg
DATABASE_PASSWORD=YOUR_SUPABASE_PASSWORD_HERE
DATABASE_SSL=true
DATABASE_SSL_REJECT_UNAUTHORIZED=false
DATABASE_SCHEMA=public

# Connection Pool Settings (Optimized for Supabase)
DATABASE_POOL_MIN=2
DATABASE_POOL_MAX=10
DATABASE_ACQUIRE_TIMEOUT=60000
DATABASE_CONNECTION_TIMEOUT=60000
DATABASE_STATEMENT_TIMEOUT=30000
DATABASE_QUERY_TIMEOUT=30000

# Alternative: Use Supabase Connection String (replace the above DATABASE_* variables)
# DATABASE_URL=postgresql://postgres.gbhkbpggyuyzdeccwqxg:YOUR_PASSWORD@aws-1-ap-south-1.pooler.supabase.com:5432/postgres?sslmode=require

# App Configuration (Generate new secrets for production)
HOST=0.0.0.0
PORT=1337
APP_KEYS=${generateRandomString()},${generateRandomString()},${generateRandomString()},${generateRandomString()}
API_TOKEN_SALT=${generateRandomString()}
ADMIN_JWT_SECRET=${generateRandomString()}
TRANSFER_TOKEN_SALT=${generateRandomString()}
JWT_SECRET=${generateRandomString()}

# Optional: Enable database debugging
# DATABASE_DEBUG=true
`;

  console.log('📋 Environment Configuration:');
  console.log('─'.repeat(80));
  console.log(envContent);
  console.log('─'.repeat(80));
  console.log('');

  if (!fs.existsSync(envPath)) {
    try {
      fs.writeFileSync(envPath, envContent);
      console.log('✅ Created .env file successfully!');
    } catch (error) {
      console.log('❌ Could not create .env file. Please create it manually.');
    }
  }

  console.log('');
  console.log('🔧 Next Steps:');
  console.log('1. ⚠️  IMPORTANT: Replace "YOUR_SUPABASE_PASSWORD_HERE" with your actual Supabase password');
  console.log('2. 🔍 Verify your Supabase connection details:');
  console.log('   - Go to your Supabase project dashboard');
  console.log('   - Navigate to Settings > Database');
  console.log('   - Copy the connection details');
  console.log('3. 🗄️  Make sure your Supabase project is not paused');
  console.log('4. 🧪 Test the connection: node scripts/test-db-connection.js');
  console.log('5. 🚀 Start your app: npm run dev');
  console.log('');

  console.log('💡 Common Supabase Issues & Solutions:');
  console.log('');
  console.log('🔐 Authentication Error:');
  console.log('   - Double-check your password');
  console.log('   - Ensure your user has database access');
  console.log('');
  console.log('🔗 Connection Refused:');
  console.log('   - Check if your Supabase project is paused');
  console.log('   - Verify the host URL is correct');
  console.log('   - Ensure SSL is enabled (DATABASE_SSL=true)');
  console.log('');
  console.log('⏰ Connection Timeout:');
  console.log('   - Check your internet connection');
  console.log('   - Verify firewall settings');
  console.log('   - Try increasing timeout values');
  console.log('');

  console.log('🔍 Connection String Format (Alternative):');
  console.log('If individual variables don\'t work, try using DATABASE_URL instead:');
  console.log('DATABASE_URL=postgresql://username:password@host:5432/database?sslmode=require');
  console.log('');
}

// Run the setup
if (require.main === module) {
  createEnvFile();
}

module.exports = { createEnvFile };
