const { execSync } = require('child_process');

function testPStatusSolution() {
  try {
    console.log('🧪 Testing PStatus Field Solution...');
    
    // Test 1: Check API response
    console.log('\n1. Testing API response...');
    try {
      const response = execSync('curl -s "http://localhost:1337/api/products"', { encoding: 'utf8' });
      const data = JSON.parse(response);
      
      if (data.data && data.data.length > 0) {
        const product = data.data[0];
        console.log('✅ API Response received');
        console.log('📊 Product data:');
        console.log(`   - Title: ${product.title}`);
        console.log(`   - Status: "${product.status}"`);
        console.log(`   - PStatus: "${product.pstatus || 'Not found'}"`);
        
        // Check if status is present (mapped from pstatus)
        if (product.status) {
          console.log('✅ Status field present in API response');
        } else {
          console.log('❌ Status field missing in API response');
        }
      } else {
        console.log('❌ No product data received');
      }
    } catch (error) {
      console.log('❌ API test failed:', error.message);
    }
    
    // Test 2: Test status update via API
    console.log('\n2. Testing status update via API...');
    try {
      const updateData = JSON.stringify({
        data: {
          status: 'active'
        }
      });
      const response = execSync(`curl -s -X PUT "http://localhost:1337/api/products/quzzf60wgjh31rnnnkg4tk53" -H "Content-Type: application/json" -d '${updateData}'`, { encoding: 'utf8' });
      const data = JSON.parse(response);
      
      if (data.data) {
        console.log('✅ Update successful');
        console.log(`   - Status: "${data.data.status}"`);
        console.log(`   - PStatus: "${data.data.pstatus || 'Not found'}"`);
      } else {
        console.log('❌ Update failed:', data.error?.message || 'Unknown error');
      }
    } catch (error) {
      console.log('❌ Update test failed:', error.message);
    }
    
    // Test 3: Verify update
    console.log('\n3. Verifying update...');
    try {
      const response = execSync('curl -s "http://localhost:1337/api/products/quzzf60wgjh31rnnnkg4tk53"', { encoding: 'utf8' });
      const data = JSON.parse(response);
      
      if (data.data) {
        console.log(`✅ Current status: "${data.data.status}"`);
        console.log(`✅ Current pstatus: "${data.data.pstatus || 'Not found'}"`);
      }
    } catch (error) {
      console.log('❌ Verification failed:', error.message);
    }
    
    console.log('\n🎯 Next steps:');
    console.log('1. Go to admin panel: http://localhost:1337/admin');
    console.log('2. Content Manager → Product');
    console.log('3. Edit any product');
    console.log('4. Look for "pstatus" field (should show current value)');
    console.log('5. Test changing the pstatus value');
    
    console.log('\n📝 Database Migration Required:');
    console.log('Run: node migrate-status-to-pstatus.js');
    console.log('Then execute the SQL commands in your database');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testPStatusSolution();
