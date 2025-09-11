const strapi = require('@strapi/strapi');

async function testStatusField() {
  try {
    // Initialize Strapi
    const app = await strapi().load();
    
    console.log('Testing status field...');
    
    // Get a product
    const product = await app.documents('api::product.product').findOne({
      documentId: 'quzzf60wgjh31rnnnkg4tk53'
    });
    
    console.log('Current product:', {
      id: product.id,
      documentId: product.documentId,
      title: product.title,
      status: product.status,
      statusType: typeof product.status
    });
    
    // Try to update status
    console.log('Updating status to "active"...');
    const updated = await app.documents('api::product.product').update({
      documentId: 'quzzf60wgjh31rnnnkg4tk53',
      data: { status: 'active' }
    });
    
    console.log('Updated product:', {
      id: updated.id,
      status: updated.status
    });
    
    // Test direct database update
    console.log('Testing direct database update...');
    const db = app.db;
    await db.query('api::product.product').update({
      where: { id: product.id },
      data: { status: 'inactive' }
    });
    
    // Check result
    const final = await app.documents('api::product.product').findOne({
      documentId: 'quzzf60wgjh31rnnnkg4tk53'
    });
    
    console.log('Final status:', final.status);
    
    await app.destroy();
  } catch (error) {
    console.error('Error:', error);
  }
}

testStatusField();
