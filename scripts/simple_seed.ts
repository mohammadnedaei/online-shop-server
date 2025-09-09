// Simple seed script to create basic product data
// Run with: npx tsx ./scripts/simple_seed.ts

async function simpleSeed() {
  try {
    const { createStrapi, compileStrapi } = require('@strapi/strapi');
    
    console.log('🔍 Loading Strapi...');
    const appContext = await compileStrapi();
    const app = await createStrapi(appContext).load();
    
    app.log.level = 'error'; // Reduce noise
    
    console.log('✅ Strapi loaded successfully!');
    
    // Set permissions first
    console.log('🔧 Setting public permissions...');
    const publicRole = await app.query('plugin::users-permissions.role').findOne({
      where: { type: 'public' }
    });
    
    if (publicRole) {
      const productPermissions = [
        'api::product.product.find',
        'api::product.product.findOne',
        'api::product-variant.product-variant.find',
        'api::product-variant.product-variant.findOne',
        'api::product-category.product-category.find',
        'api::product-category.product-category.findOne'
      ];
      
      for (const action of productPermissions) {
        await app.query('plugin::users-permissions.permission').create({
          data: { action, role: publicRole.id }
        });
      }
      console.log('✅ Permissions set');
    }
    
    // Create a simple category
    console.log('📁 Creating category...');
    const category = await app.documents('api::product-category.product-category' as any).create({
      data: {
        name: 'Electronics',
        slug: 'electronics',
        description: 'Electronic devices and gadgets',
        is_active: true,
        publishedAt: new Date()
      }
    });
    console.log('✅ Category created:', category.name);
    
    // Create a simple product
    console.log('📦 Creating product...');
    const product = await app.documents('api::product.product' as any).create({
      data: {
        title: 'Sample Product',
        slug: 'sample-product',
        short_description: 'This is a sample product for testing',
        status: 'active',
        brand: 'Test Brand',
        tags: ['sample', 'test'],
        categories: [category.documentId],
        publishedAt: new Date()
      }
    });
    console.log('✅ Product created:', product.title);
    
    // Create a variant
    console.log('🔧 Creating variant...');
    const variant = await app.documents('api::product-variant.product-variant' as any).create({
      data: {
        sku: 'SAMPLE-001',
        price: 99.99,
        currency: 'USD',
        is_active: true,
        stock_policy: 'track',
        product: product.documentId
      }
    });
    console.log('✅ Variant created:', variant.sku);
    
    // Create inventory
    console.log('📊 Creating inventory...');
    await app.documents('api::inventory-level.inventory-level' as any).create({
      data: {
        on_hand: 100,
        allocated: 0,
        safety_stock: 10,
        warehouse_id: 'main',
        variant: variant.documentId
      }
    });
    console.log('✅ Inventory created');
    
    console.log('🎉 Simple seed completed successfully!');
    console.log('📝 You can now:');
    console.log('   1. Start the server: npm run develop');
    console.log('   2. Visit: http://localhost:1337/admin');
    console.log('   3. Test API: http://localhost:1337/api/products');
    
    await app.destroy();
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error during seeding:', error);
    process.exit(1);
  }
}

// Check if already seeded
async function checkAndSeed() {
  try {
    const { createStrapi, compileStrapi } = require('@strapi/strapi');
    const appContext = await compileStrapi();
    const app = await createStrapi(appContext).load();
    
    const existingProducts = await app.documents('api::product.product' as any).findMany({});
    
    if (existingProducts.length > 0) {
      console.log('✅ Products already exist. Skipping seed.');
      console.log(`Found ${existingProducts.length} products.`);
      await app.destroy();
      process.exit(0);
    }
    
    await app.destroy();
    await simpleSeed();
    
  } catch (error) {
    console.log('🌱 No existing data found, proceeding with seed...');
    await simpleSeed();
  }
}

checkAndSeed();
