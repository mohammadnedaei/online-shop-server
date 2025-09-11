/**
 * Quick fix for inventory-level permissions
 * Adds findOne permission for public role
 */

const { createStrapi } = require('@strapi/strapi');

async function fixInventoryPermissions() {
  console.log('Starting Strapi to fix inventory permissions...');
  
  const strapi = await createStrapi({
    appDir: process.cwd(),
    distDir: './dist'
  });

  try {
    console.log('Setting up inventory-level permissions...');
    
    // Get the public role
    const publicRole = await strapi.query('plugin::users-permissions.role').findOne({
      where: { type: 'public' }
    });

    if (!publicRole) {
      console.error('Public role not found');
      return;
    }

    console.log('Found public role:', publicRole.id);

    // Check if findOne permission already exists
    const existingPermission = await strapi.query('plugin::users-permissions.permission').findOne({
      where: {
        action: 'api::inventory-level.inventory-level.findOne',
        role: publicRole.id
      }
    });

    if (existingPermission) {
      console.log('findOne permission already exists for inventory-level');
    } else {
      // Create the findOne permission
      await strapi.query('plugin::users-permissions.permission').create({
        data: {
          action: 'api::inventory-level.inventory-level.findOne',
          role: publicRole.id
        }
      });
      console.log('✅ Added findOne permission for inventory-level');
    }

    console.log('✅ Inventory permissions fixed successfully!');
    
  } catch (error) {
    console.error('Error fixing permissions:', error);
  } finally {
    await strapi.destroy();
  }
}

fixInventoryPermissions().catch(console.error);
