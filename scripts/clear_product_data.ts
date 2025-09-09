// Script to clear all product-related data
// Run with: npx tsx ./scripts/clear_product_data.ts

async function clearProductData() {
  try {
    const { createStrapi, compileStrapi } = require('@strapi/strapi');
    
    console.log('🔍 Loading Strapi...');
    const appContext = await compileStrapi();
    const app = await createStrapi(appContext).load();
    
    app.log.level = 'error';
    
    console.log('🗑️ Clearing product data...');
    
    // Clear in reverse dependency order
    const contentTypes = [
      'api::product-review.product-review',
      'api::product-question.product-question',
      'api::product-attribute-value.product-attribute-value',
      'api::product-relation.product-relation',
      'api::product-bundle.product-bundle',
      'api::product-download.product-download',
      'api::external-listing.external-listing',
      'api::product-media.product-media',
      'api::product-price.product-price',
      'api::inventory-level.inventory-level',
      'api::product-variant.product-variant',
      'api::product.product',
      'api::product-category.product-category',
      'api::attribute-definition.attribute-definition'
    ];
    
    for (const contentType of contentTypes) {
      try {
        console.log(`Clearing ${contentType}...`);
        const entries = await app.documents(contentType as any).findMany({});
        
        if (entries.length > 0) {
          for (const entry of entries) {
            await app.documents(contentType as any).delete({
              documentId: entry.documentId
            });
          }
          console.log(`✅ Cleared ${entries.length} entries from ${contentType}`);
        } else {
          console.log(`⚪ No entries found in ${contentType}`);
        }
      } catch (error) {
        console.log(`⚠️ Error clearing ${contentType}:`, error.message);
      }
    }
    
    // Reset the seed flag
    console.log('🔄 Resetting seed flags...');
    const pluginStore = app.store({
      environment: app.config.environment,
      type: 'type',
      name: 'setup'
    });
    
    await pluginStore.set({ key: 'productDataImported', value: false });
    
    console.log('✅ Product data cleared successfully!');
    console.log('🌱 You can now run: npm run seed:products');
    
    await app.destroy();
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error clearing product data:', error);
    process.exit(1);
  }
}

clearProductData();
