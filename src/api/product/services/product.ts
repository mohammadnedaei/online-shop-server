/**
 * product service
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreService('api::product.product' as any, ({ strapi }) => ({
  // Custom method to calculate product availability
  async calculateAvailability(productId: string) {
    const product = await strapi.documents('api::product.product' as any).findOne({
      documentId: productId,
      populate: {
        variants: {
          populate: {
            inventory_levels: true
          }
        }
      } as any
    });

    if (!product || !(product as any).variants) {
      return { available: false, total_stock: 0 };
    }

    let totalStock = 0;
    let hasAvailable = false;

    for (const variant of (product as any).variants) {
      if (variant.inventory_levels && variant.inventory_levels.length > 0) {
        for (const inventory of variant.inventory_levels) {
          const available = inventory.on_hand - inventory.allocated;
          totalStock += available;
          if (available > 0) {
            hasAvailable = true;
          }
        }
      }
    }

    return {
      available: hasAvailable,
      total_stock: totalStock
    };
  },

  // Custom method to get product variants with stock
  async getVariantsWithStock(productId: string) {
    const variants = await strapi.documents('api::product-variant.product-variant' as any).findMany({
      filters: {
        product: productId
      } as any,
      populate: {
        inventory_levels: true,
        prices: true,
        media: true
      } as any
    });

    return variants.map((variant: any) => {
      let totalStock = 0;
      if (variant.inventory_levels) {
        totalStock = variant.inventory_levels.reduce((sum: number, inv: any) => 
          sum + (inv.on_hand - inv.allocated), 0
        );
      }

      return {
        ...variant,
        stock_available: totalStock,
        in_stock: totalStock > 0
      };
    });
  },

  // Custom method to reserve inventory
  async reserveInventory(variantId: string, quantity: number, orderId?: string) {
    const variant = await strapi.documents('api::product-variant.product-variant' as any).findOne({
      documentId: variantId,
      populate: {
        inventory_levels: true
      } as any
    });

    if (!variant || !(variant as any).inventory_levels) {
      throw new Error('Variant not found or no inventory levels');
    }

    let remainingQuantity = quantity;
    const updates: any[] = [];

    for (const inventory of (variant as any).inventory_levels) {
      if (remainingQuantity <= 0) break;

      const available = inventory.on_hand - inventory.allocated;
      const toAllocate = Math.min(available, remainingQuantity);

      if (toAllocate > 0) {
        updates.push({
          id: inventory.id,
          allocated: inventory.allocated + toAllocate
        });
        remainingQuantity -= toAllocate;
      }
    }

    if (remainingQuantity > 0) {
      throw new Error('Insufficient inventory');
    }

    // Update inventory levels
    for (const update of updates) {
      await strapi.documents('api::inventory-level.inventory-level' as any).update({
        documentId: update.id,
        data: {
          allocated: update.allocated
        } as any
      });
    }

    return {
      success: true,
      allocated: quantity,
      order_id: orderId
    };
  },

  // Custom method to update product status
  async updateProductStatus(productId: string, status: string) {
    if (!['draft', 'active', 'inactive', 'archived', 'published'].includes(status)) {
      throw new Error('Invalid status value. Must be one of: draft, active, inactive, archived, published');
    }

    const product = await strapi.documents('api::product.product' as any).findOne({
      documentId: productId
    });

    if (!product) {
      throw new Error('Product not found');
    }

    // Use direct database update to bypass Strapi validation
    const db = strapi.db;
    await db.query('api::product.product').update({
      where: { id: product.id },
      data: { status }
    });

    // Fetch the updated product
    const updatedProduct = await strapi.documents('api::product.product' as any).findOne({
      documentId: productId
    });

    return updatedProduct;
  },

  // Custom method to get products by status
  async getProductsByStatus(status: string) {
    if (!['draft', 'active', 'inactive', 'archived', 'published'].includes(status)) {
      throw new Error('Invalid status value. Must be one of: draft, active, inactive, archived, published');
    }

    const products = await strapi.documents('api::product.product' as any).findMany({
      filters: { status },
      populate: {
        variants: {
          populate: {
            prices: {
              filters: {
                $or: [
                  { ends_at: { $null: true } },
                  { ends_at: { $gte: new Date() } }
                ]
              }
            },
            inventory_levels: true,
            media: {
              sort: 'position:asc'
            }
          }
        },
        media: {
          sort: 'position:asc'
        },
        categories: {
          filters: { is_active: true },
          sort: 'position:asc'
        }
      }
    });

    return products;
  }
}));
