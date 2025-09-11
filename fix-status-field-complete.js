const { execSync } = require('child_process');
const fs = require('fs');

console.log('🔧 Complete Status Field Fix...');

// Step 1: Clear all caches
console.log('\n1. Clearing all caches...');
try {
  execSync('rm -rf .strapi/cache', { stdio: 'inherit' });
  console.log('✅ Strapi cache cleared');
} catch (error) {
  console.log('⚠️  Strapi cache clear failed');
}

try {
  execSync('rm -rf dist', { stdio: 'inherit' });
  console.log('✅ Dist folder cleared');
} catch (error) {
  console.log('⚠️  Dist clear failed');
}

try {
  execSync('rm -rf node_modules/.cache', { stdio: 'inherit' });
  console.log('✅ Node modules cache cleared');
} catch (error) {
  console.log('⚠️  Node modules cache clear failed');
}

// Step 2: Test current status values
console.log('\n2. Testing current status values...');
try {
  const response = execSync('curl -s "http://localhost:1337/api/products"', { encoding: 'utf8' });
  const data = JSON.parse(response);
  
  if (data.data && data.data.length > 0) {
    console.log('✅ API is working');
    console.log('📊 Current status values:');
    data.data.forEach((product, index) => {
      console.log(`   ${index + 1}. ${product.title}: "${product.status}"`);
    });
  }
} catch (error) {
  console.log('❌ API test failed - server might not be running');
  console.log('   Please start server with: npm run develop');
}

// Step 3: Instructions
console.log('\n3. Next steps:');
console.log('   a) Stop current server (Ctrl+C)');
console.log('   b) Run: npm run build');
console.log('   c) Run: npm run develop');
console.log('   d) Clear browser cache or use incognito mode');
console.log('   e) Test admin panel: http://localhost:1337/admin');
console.log('   f) Edit product - status should show current value');

console.log('\n🎯 The issue is that Strapi admin panel needs a complete rebuild to recognize field changes!');
