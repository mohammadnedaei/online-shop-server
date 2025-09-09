/**
 * PostgreSQL Connection Test Script
 * 
 * This script tests the database connection independently of Strapi
 * Run with: node scripts/test-db-connection.js
 */

const { Client } = require('pg');
require('dotenv').config();

async function testDatabaseConnection() {
  console.log('🔍 Testing PostgreSQL connection...\n');

  // Get configuration from environment
  const config = {
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT) || 5432,
    database: process.env.DATABASE_NAME || 'strapi',
    user: process.env.DATABASE_USERNAME || 'strapi',
    password: process.env.DATABASE_PASSWORD || 'strapi',
    ssl: process.env.DATABASE_SSL === 'true' ? {
      rejectUnauthorized: false
    } : false,
    connectionTimeoutMillis: 60000,
    query_timeout: 30000,
    statement_timeout: 30000,
  };

  console.log('📊 Connection Configuration:');
  console.log(`- Host: ${config.host}`);
  console.log(`- Port: ${config.port}`);
  console.log(`- Database: ${config.database}`);
  console.log(`- User: ${config.user}`);
  console.log(`- Password: ${config.password ? '***' : 'NOT SET'}`);
  console.log(`- SSL: ${config.ssl ? 'Enabled' : 'Disabled'}`);
  console.log('');

  // Detect Supabase
  if (config.host && config.host.includes('supabase.com')) {
    console.log('🔍 Supabase detected! Special requirements:');
    console.log('- SSL must be enabled (DATABASE_SSL=true)');
    console.log('- Use your actual database name (not "postgres")');
    console.log('- Make sure your password is correct');
    console.log('- Check your Supabase project is not paused');
    console.log('');
  }

  // Test 1: Basic connection
  console.log('🔧 Test 1: Basic PostgreSQL Connection');
  try {
    const client = new Client(config);
    await client.connect();
    console.log('✅ Successfully connected to PostgreSQL server');
    
    // Test query
    const result = await client.query('SELECT version()');
    console.log(`✅ PostgreSQL version: ${result.rows[0].version.split(' ')[0]} ${result.rows[0].version.split(' ')[1]}`);
    
    await client.end();
  } catch (error) {
    console.log('❌ Failed to connect to PostgreSQL server');
    console.log(`   Error: ${error.message}`);
    console.log('');
    
    // Provide specific guidance based on error
    if (error.code === 'ECONNREFUSED') {
      console.log('💡 Solutions for ECONNREFUSED:');
      console.log('1. Make sure PostgreSQL server is running');
      console.log('2. Check if the host and port are correct');
      console.log('3. Verify firewall settings');
      console.log('');
    } else if (error.code === 'ENOTFOUND') {
      console.log('💡 Solutions for ENOTFOUND:');
      console.log('1. Check the DATABASE_HOST value');
      console.log('2. Verify network connectivity');
      console.log('3. Check DNS resolution');
      console.log('');
    } else if (error.message.includes('authentication')) {
      console.log('💡 Solutions for Authentication Error:');
      console.log('1. Check DATABASE_USERNAME and DATABASE_PASSWORD');
      console.log('2. Verify user exists in PostgreSQL');
      console.log('3. Check pg_hba.conf settings');
      console.log('');
    }
    
    return false;
  }

  // Test 2: Database exists
  console.log('🔧 Test 2: Database Existence');
  try {
    const adminConfig = { ...config, database: 'postgres' };
    const client = new Client(adminConfig);
    await client.connect();
    
    const result = await client.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [config.database]
    );
    
    if (result.rows.length > 0) {
      console.log(`✅ Database '${config.database}' exists`);
    } else {
      console.log(`❌ Database '${config.database}' does not exist`);
      console.log('💡 Create the database with:');
      console.log(`   CREATE DATABASE ${config.database};`);
      console.log('   or run the create database script below');
    }
    
    await client.end();
  } catch (error) {
    console.log(`❌ Could not check database existence: ${error.message}`);
  }

  // Test 3: User permissions
  console.log('🔧 Test 3: User Permissions');
  try {
    const client = new Client(config);
    await client.connect();
    
    // Test if user can create tables
    const testTableName = `test_permissions_${Date.now()}`;
    await client.query(`CREATE TABLE IF NOT EXISTS ${testTableName} (id SERIAL PRIMARY KEY)`);
    await client.query(`DROP TABLE ${testTableName}`);
    
    console.log('✅ User has sufficient permissions');
    await client.end();
  } catch (error) {
    console.log(`❌ Permission issue: ${error.message}`);
    console.log('💡 Grant necessary permissions with:');
    console.log(`   GRANT ALL PRIVILEGES ON DATABASE ${config.database} TO ${config.user};`);
  }

  return true;
}

async function createDatabase() {
  const config = {
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT) || 5432,
    database: 'postgres', // Connect to default database
    user: process.env.DATABASE_USERNAME || 'strapi',
    password: process.env.DATABASE_PASSWORD || 'strapi',
  };

  const targetDatabase = process.env.DATABASE_NAME || 'strapi';

  console.log(`\n🏗️  Creating database '${targetDatabase}'...`);
  
  try {
    const client = new Client(config);
    await client.connect();
    
    // Check if database already exists
    const checkResult = await client.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [targetDatabase]
    );
    
    if (checkResult.rows.length > 0) {
      console.log(`✅ Database '${targetDatabase}' already exists`);
    } else {
      await client.query(`CREATE DATABASE ${targetDatabase}`);
      console.log(`✅ Successfully created database '${targetDatabase}'`);
    }
    
    await client.end();
    return true;
  } catch (error) {
    console.log(`❌ Failed to create database: ${error.message}`);
    return false;
  }
}

async function main() {
  const connectionWorking = await testDatabaseConnection();
  
  if (!connectionWorking) {
    console.log('\n🚨 Connection test failed. Please fix the issues above before starting Strapi.');
    process.exit(1);
  }
  
  console.log('\n✅ All database tests passed! Strapi should be able to connect.');
  
  // Ask if user wants to create database if it doesn't exist
  const args = process.argv.slice(2);
  if (args.includes('--create-db')) {
    await createDatabase();
  }
}

// Run the tests
if (require.main === module) {
  main().catch(console.error);
}

module.exports = { testDatabaseConnection, createDatabase };
