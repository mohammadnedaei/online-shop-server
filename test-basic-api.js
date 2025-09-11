const { execSync } = require('child_process');

function testBasicAPI() {
  try {
    console.log('🧪 Testing basic product API...');
    
    // Test 1: Get all products
    console.log('\n1. Testing GET /api/products');
    try {
      const response1 = execSync('curl -s "http://localhost:1337/api/products"', { encoding: 'utf8' });
      const data1 = JSON.parse(response1);
      console.log('✅ API Response received');
      console.log('Products count:', data1.data?.length || 0);
      
      if (data1.data && data1.data.length > 0) {
        const firstProduct = data1.data[0];
        console.log('First product:', {
          id: firstProduct.id,
          documentId: firstProduct.documentId,
          title: firstProduct.title,
          status: firstProduct.status
        });
        
        // Test 2: Get single product
        console.log('\n2. Testing GET /api/products/:id');
        try {
          const response2 = execSync(`curl -s "http://localhost:1337/api/products/${firstProduct.documentId}"`, { encoding: 'utf8' });
          const data2 = JSON.parse(response2);
          console.log('✅ Single product API works');
          console.log('Product status:', data2.data?.status);
        } catch (error) {
          console.log('❌ Single product API failed:', error.message);
        }
        
        // Test 3: Try to update status using PUT
        console.log('\n3. Testing PUT /api/products/:id');
        try {
          const updateData = JSON.stringify({
            data: {
              status: 'active'
            }
          });
          const response3 = execSync(`curl -s -X PUT "http://localhost:1337/api/products/${firstProduct.documentId}" -H "Content-Type: application/json" -d '${updateData}'`, { encoding: 'utf8' });
          const data3 = JSON.parse(response3);
          console.log('✅ Update API works');
          console.log('Update result:', data3.data?.status || data3.error?.message);
        } catch (error) {
          console.log('❌ Update API failed:', error.message);
        }
      }
    } catch (error) {
      console.log('❌ Basic API failed:', error.message);
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testBasicAPI();
