const { execSync } = require('child_process');

console.log('🔄 Migrating status field to pstatus...');

// This script will help you migrate the existing status field to pstatus
// You'll need to run this in your database directly

const migrationSQL = `
-- Connect to your database and run these commands:

-- 1. Add pstatus column if it doesn't exist
ALTER TABLE products ADD COLUMN IF NOT EXISTS pstatus VARCHAR(20) DEFAULT 'draft';

-- 2. Copy existing status values to pstatus
UPDATE products SET pstatus = status WHERE status IS NOT NULL;

-- 3. Set default value for any null pstatus
UPDATE products SET pstatus = 'draft' WHERE pstatus IS NULL;

-- 4. Make pstatus NOT NULL
ALTER TABLE products ALTER COLUMN pstatus SET NOT NULL;

-- 5. Optional: Keep the old status column for backup, or drop it
-- ALTER TABLE products DROP COLUMN status;
`;

console.log('📝 Database Migration SQL:');
console.log(migrationSQL);

console.log('\n🔧 Steps to complete migration:');
console.log('1. Connect to your database');
console.log('2. Run the SQL commands above');
console.log('3. Restart your Strapi server');
console.log('4. Test the admin panel - pstatus field should work');

console.log('\n🧪 Test after migration:');
console.log('1. Go to admin panel: http://localhost:1337/admin');
console.log('2. Content Manager → Product');
console.log('3. Edit any product');
console.log('4. Look for "pstatus" field (should show current value)');
console.log('5. Test API: curl "http://localhost:1337/api/products" | jq ".data[0].status"');
