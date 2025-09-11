const { execSync } = require('child_process');

function testStatusValues() {
  try {
    console.log('🧪 Testing status values from database...');
    
    // Get all products and their status values
    console.log('\n1. Getting all products with status...');
    const response = execSync('curl -s "http://localhost:1337/api/products"', { encoding: 'utf8' });
    const data = JSON.parse(response);
    
    console.log('✅ API Response received');
    console.log('Products count:', data.data?.length || 0);
    
    if (data.data && data.data.length > 0) {
      console.log('\n📊 Status values in database:');
      data.data.forEach((product, index) => {
        console.log(`${index + 1}. ${product.title}:`);
        console.log(`   - ID: ${product.id}`);
        console.log(`   - DocumentID: ${product.documentId}`);
        console.log(`   - Status: "${product.status}"`);
        console.log(`   - Status Type: ${typeof product.status}`);
        console.log('');
      });
      
      // Check for any null/undefined status values
      const nullStatus = data.data.filter(p => !p.status || p.status === null || p.status === undefined);
      if (nullStatus.length > 0) {
        console.log('⚠️  Products with null/undefined status:');
        nullStatus.forEach(p => {
          console.log(`   - ${p.title} (ID: ${p.id})`);
        });
      } else {
        console.log('✅ All products have status values');
      }
      
      // Check for invalid status values
      const validStatuses = ['draft', 'active', 'inactive', 'archived', 'published'];
      const invalidStatus = data.data.filter(p => p.status && !validStatuses.includes(p.status));
      if (invalidStatus.length > 0) {
        console.log('⚠️  Products with invalid status values:');
        invalidStatus.forEach(p => {
          console.log(`   - ${p.title}: "${p.status}"`);
        });
      } else {
        console.log('✅ All products have valid status values');
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testStatusValues();
