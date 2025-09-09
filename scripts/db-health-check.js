/**
 * Database Health Check Script
 * 
 * This script helps diagnose and fix database connection issues.
 * Run with: node scripts/db-health-check.js
 */

const path = require('path');

async function checkDatabaseHealth() {
  console.log('🔍 Starting database health check...\n');

  try {
    // Check environment variables
    console.log('📊 Environment Configuration:');
    console.log(`- NODE_ENV: ${process.env.NODE_ENV || 'development'}`);
    console.log(`- DATABASE_CLIENT: ${process.env.DATABASE_CLIENT || 'sqlite (default)'}`);
    console.log(`- DATABASE_HOST: ${process.env.DATABASE_HOST || 'localhost (default)'}`);
    console.log(`- DATABASE_PORT: ${process.env.DATABASE_PORT || 'default'}`);
    console.log(`- DATABASE_NAME: ${process.env.DATABASE_NAME || 'strapi (default)'}`);
    console.log(`- DATABASE_POOL_MAX: ${process.env.DATABASE_POOL_MAX || '20 (updated default)'}`);
    console.log(`- DATABASE_ACQUIRE_TIMEOUT: ${process.env.DATABASE_ACQUIRE_TIMEOUT || '60000 (updated default)'}`);
    console.log('');

    // Check for common issues
    console.log('🔧 Recommendations:');
    
    if (!process.env.DATABASE_POOL_MAX || parseInt(process.env.DATABASE_POOL_MAX) < 15) {
      console.log('⚠️  Consider increasing DATABASE_POOL_MAX to 20+ for complex queries');
    }
    
    if (!process.env.DATABASE_ACQUIRE_TIMEOUT) {
      console.log('⚠️  Consider setting DATABASE_ACQUIRE_TIMEOUT to 60000ms');
    }
    
    console.log('✅ Set environment variables to override defaults:');
    console.log('   DATABASE_POOL_MIN=2');
    console.log('   DATABASE_POOL_MAX=20');
    console.log('   DATABASE_ACQUIRE_TIMEOUT=60000');
    console.log('   DATABASE_CONNECTION_TIMEOUT=60000');
    console.log('');

    console.log('💡 If you continue having connection issues:');
    console.log('1. Restart your database server');
    console.log('2. Clear any stale connections');
    console.log('3. Check database server logs');
    console.log('4. Verify database credentials and connectivity');
    console.log('5. Consider using connection pooling at the database level');
    
  } catch (error) {
    console.error('❌ Error checking database configuration:', error.message);
  }
}

// Run the health check
if (require.main === module) {
  checkDatabaseHealth();
}

module.exports = { checkDatabaseHealth };
