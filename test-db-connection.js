const { Client } = require('pg');

// Test database connection with Supabase
async function testDatabaseConnection() {
  console.log('🔍 Testing Supabase Database Connection...\n');

  const client = new Client({
    host: 'aws-1-ap-south-1.pooler.supabase.com',
    port: 5432,
    database: 'postgres',
    user: 'postgres.gbhkbpggyuyzdeccwqxg',
    password: 'Mone656454',
    ssl: false,
    connectionTimeoutMillis: 10000,
  });

  try {
    console.log('⏳ Attempting to connect...');
    await client.connect();
    console.log('✅ Connected successfully!');

    // Test query
    console.log('⏳ Testing query...');
    const result = await client.query('SELECT version();');
    console.log('✅ Query successful!');
    console.log('📊 Database version:', result.rows[0].version);

    // Check connection count
    console.log('⏳ Checking connection count...');
    const connectionCount = await client.query(`
      SELECT count(*) as active_connections 
      FROM pg_stat_activity 
      WHERE state = 'active' AND application_name = 'strapi_app';
    `);
    console.log('📊 Active Strapi connections:', connectionCount.rows[0].active_connections);

    // Check total connections
    const totalConnections = await client.query(`
      SELECT count(*) as total_connections 
      FROM pg_stat_activity;
    `);
    console.log('📊 Total database connections:', totalConnections.rows[0].total_connections);

    // Check connection limit
    const maxConnections = await client.query('SHOW max_connections;');
    console.log('📊 Max connections allowed:', maxConnections.rows[0].max_connections);

  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    
    if (error.code === 'ENOTFOUND') {
      console.log('💡 DNS resolution failed. Check your internet connection.');
    } else if (error.code === 'ECONNREFUSED') {
      console.log('💡 Connection refused. Check if Supabase is accessible.');
    } else if (error.code === '28P01') {
      console.log('💡 Authentication failed. Check your credentials.');
    } else if (error.code === 'ETIMEDOUT') {
      console.log('💡 Connection timeout. Try reducing pool size or check network.');
    }
    
    return false;
  } finally {
    try {
      await client.end();
      console.log('🔌 Connection closed.');
    } catch (closeError) {
      console.log('⚠️ Error closing connection:', closeError.message);
    }
  }

  return true;
}

// Test connection pool behavior
async function testConnectionPool() {
  console.log('\n🏊 Testing Connection Pool Behavior...\n');

  const connections = [];
  const maxTestConnections = 3;

  try {
    // Create multiple connections to test pool
    for (let i = 0; i < maxTestConnections; i++) {
      console.log(`⏳ Creating connection ${i + 1}...`);
      const client = new Client({
        host: 'aws-1-ap-south-1.pooler.supabase.com',
        port: 5432,
        database: 'postgres',
        user: 'postgres.gbhkbpggyuyzdeccwqxg',
        password: 'Mone656454',
        ssl: false,
        connectionTimeoutMillis: 10000,
      });

      await client.connect();
      connections.push(client);
      console.log(`✅ Connection ${i + 1} established`);
    }

    console.log(`✅ Successfully created ${connections.length} connections`);
    
    // Test concurrent queries
    console.log('⏳ Testing concurrent queries...');
    const queries = connections.map((client, index) => 
      client.query(`SELECT 'Query from connection ${index + 1}' as message`)
    );

    const results = await Promise.all(queries);
    console.log('✅ All concurrent queries completed');
    
    results.forEach((result, index) => {
      console.log(`📊 ${result.rows[0].message}`);
    });

  } catch (error) {
    console.error('❌ Pool test failed:', error.message);
    return false;
  } finally {
    // Close all connections
    console.log('🔌 Closing all test connections...');
    for (const client of connections) {
      try {
        await client.end();
      } catch (closeError) {
        console.log('⚠️ Error closing connection:', closeError.message);
      }
    }
  }

  return true;
}

// Main test function
async function runDatabaseTests() {
  console.log('🚀 Database Connection Test Suite\n');
  console.log('='.repeat(50));

  const basicConnectionSuccess = await testDatabaseConnection();
  
  if (basicConnectionSuccess) {
    await testConnectionPool();
  } else {
    console.log('\n❌ Basic connection failed. Skipping pool tests.');
  }

  console.log('\n' + '='.repeat(50));
  console.log('🏁 Test completed');

  if (basicConnectionSuccess) {
    console.log('\n💡 If Strapi still has connection issues:');
    console.log('1. Restart Strapi server');
    console.log('2. Check Supabase dashboard for connection limits');
    console.log('3. Consider using connection pooling on Supabase side');
    console.log('4. Monitor active connections in your Supabase dashboard');
  } else {
    console.log('\n💡 Fix basic connection issues first:');
    console.log('1. Verify Supabase credentials');
    console.log('2. Check internet connectivity');
    console.log('3. Verify Supabase project is active');
    console.log('4. Check firewall settings');
  }
}

// Run the tests
runDatabaseTests().catch(console.error);
