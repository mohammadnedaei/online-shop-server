const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔧 Fixing status field...');

// 1. Clear Strapi cache
console.log('1. Clearing Strapi cache...');
try {
  execSync('rm -rf .strapi/cache', { stdio: 'inherit' });
  console.log('✅ Cache cleared');
} catch (error) {
  console.log('⚠️  Cache clear failed (might not exist)');
}

// 2. Clear node_modules cache
console.log('2. Clearing node_modules cache...');
try {
  execSync('rm -rf node_modules/.cache', { stdio: 'inherit' });
  console.log('✅ Node modules cache cleared');
} catch (error) {
  console.log('⚠️  Node modules cache clear failed');
}

// 3. Update package.json to force rebuild
console.log('3. Forcing rebuild...');
const packagePath = path.join(__dirname, 'package.json');
const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8'));

// Add a timestamp to force rebuild
packageJson.scripts = packageJson.scripts || {};
packageJson.scripts['build:force'] = 'npm run build && echo "Build completed at ' + new Date().toISOString() + '"';

fs.writeFileSync(packagePath, JSON.stringify(packageJson, null, 2));
console.log('✅ Package.json updated');

console.log('🚀 Now run: npm run build && npm run develop');
console.log('📝 Then test the status field in admin panel');
