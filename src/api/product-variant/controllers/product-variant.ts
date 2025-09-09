/**
 * product-variant controller
 */

import { factories } from '@strapi/strapi';

// Helper function to enrich variants with computed metrics
async function enrichVariantsWithMetrics(variants, strapi) {
  if (!Array.isArray(variants)) {
    return enrichVariantWithMetrics(variants, strapi);
  }

  return Promise.all(variants.map(variant => enrichVariantWithMetrics(variant, strapi)));
}

// Helper function to enrich single variant with computed metrics
async function enrichVariantWithMetrics(variant, strapi) {
  if (!variant) return variant;

  // Calculate inventory metrics
  const inventoryMetrics = calculateInventoryMetrics(variant.inventory_levels);
  
  // Calculate effective price
  const effectivePrice = calculateEffectivePrice(variant.prices);
  
  // Calculate review stats
  const reviewStats = await calculateVariantReviewStats(variant.documentId || variant.id, strapi);
  
  return {
    ...variant,
    inventory_metrics: inventoryMetrics,
    effective_price: effectivePrice,
    review_stats: reviewStats,
    computed_at: new Date().toISOString()
  };
}

// Helper function to calculate inventory metrics
function calculateInventoryMetrics(inventoryLevels) {
  if (!inventoryLevels || inventoryLevels.length === 0) {
    return {
      on_hand: 0,
      allocated: 0,
      available: 0,
      incoming: 0,
      total_safety_stock: 0
    };
  }

  const metrics = inventoryLevels.reduce((acc, level) => {
    acc.on_hand += level.on_hand || 0;
    acc.allocated += level.allocated || 0;
    acc.incoming += level.incoming || 0;
    acc.total_safety_stock += level.safety_stock || 0;
    return acc;
  }, {
    on_hand: 0,
    allocated: 0,
    available: 0,
    incoming: 0,
    total_safety_stock: 0
  });

  // Calculate available
  metrics.available = metrics.on_hand - metrics.allocated;
  return metrics;
}

// Helper function to calculate effective price from price hierarchy
function calculateEffectivePrice(prices) {
  if (!prices || prices.length === 0) {
    return null;
  }

  // Price priority: promo > sale > base
  const activePromo = prices.find(p => p.type === 'promo');
  if (activePromo) return { amount: activePromo.amount, currency: activePromo.currency, type: 'promo' };

  const activeSale = prices.find(p => p.type === 'sale');
  if (activeSale) return { amount: activeSale.amount, currency: activeSale.currency, type: 'sale' };

  const basePrice = prices.find(p => p.type === 'base');
  if (basePrice) return { amount: basePrice.amount, currency: basePrice.currency, type: 'base' };

  return { amount: prices[0].amount, currency: prices[0].currency, type: prices[0].type };
}

// Helper function to calculate variant-specific review statistics
async function calculateVariantReviewStats(variantId, strapi) {
  try {
    const reviews = await strapi.documents('api::product-review.product-review' as any).findMany({
      filters: {
        variant: {
          documentId: variantId
        },
        status: 'approved'
      }
    });

    if (!reviews || reviews.length === 0) {
      return {
        average_rating: 0,
        total_reviews: 0,
        rating_distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
      };
    }

    const totalReviews = reviews.length;
    const totalRating = reviews.reduce((sum: number, review: any) => sum + review.rating, 0);
    const averageRating = totalRating / totalReviews;

    const ratingDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    reviews.forEach((review: any) => {
      ratingDistribution[review.rating]++;
    });

    return {
      average_rating: Math.round(averageRating * 10) / 10,
      total_reviews: totalReviews,
      rating_distribution: ratingDistribution
    };
  } catch (error) {
    console.error('Error calculating variant review stats:', error);
    return {
      average_rating: 0,
      total_reviews: 0,
      rating_distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    };
  }
}

export default factories.createCoreController('api::product-variant.product-variant' as any, ({ strapi }) => ({
  // Override default find method with enhanced population
  async find(ctx) {
    try {
      const { query } = ctx;
      
      // Enhanced default population
      if (!query.populate) {
        query.populate = {
          product: {
            populate: {
              media: {
                sort: 'position:asc',
                limit: 1
              }
            }
          },
          prices: {
            filters: {
              $or: [
                { ends_at: { $null: true } },
                { ends_at: { $gte: new Date() } }
              ]
            },
            sort: 'type:asc'
          },
          inventory_levels: true,
          media: {
            sort: 'position:asc'
          },
          reviews: {
            filters: { status: 'approved' },
            sort: 'createdAt:desc',
            limit: 5
          }
        };
      }

      // Default to active variants only for public queries
      if (!query.filters || (query.filters as any).is_active === undefined) {
        query.filters = {
          ...((query.filters as any) || {}),
          is_active: true
        };
      }

      // Default sorting by creation date
      if (!query.sort) {
        query.sort = 'createdAt:desc';
      }

      const entities = await strapi.documents('api::product-variant.product-variant' as any).findMany(query);
      
      // Add computed fields
      const enrichedEntities = await enrichVariantsWithMetrics(entities, strapi);
      
      return this.transformResponse(enrichedEntities);
    } catch (error) {
      ctx.throw(500, `Error fetching product variants: ${error.message}`);
    }
  },

  // Override default findOne method
  async findOne(ctx) {
    try {
      const { id } = ctx.params;
      const { query } = ctx;

      if (!query.populate) {
        query.populate = {
          product: {
            populate: {
              media: {
                sort: 'position:asc'
              },
              categories: true
            }
          },
          prices: {
            sort: 'type:asc'
          },
          inventory_levels: true,
          media: {
            sort: 'position:asc'
          },
          reviews: {
            filters: { status: 'approved' },
            sort: 'createdAt:desc',
            populate: {
              replies: {
                filters: { status: 'approved' }
              }
            }
          },
          downloads: true,
          bundle_components: {
            populate: {
              bundle: {
                populate: {
                  media: {
                    sort: 'position:asc',
                    limit: 1
                  }
                }
              }
            }
          }
        };
      }

      const entity = await strapi.documents('api::product-variant.product-variant' as any).findOne({
        documentId: id,
        ...query
      } as any);

      if (!entity) {
        return ctx.notFound('Product variant not found');
      }

      // Add computed fields
      const enrichedEntity = await enrichVariantWithMetrics(entity, strapi);
      
      return this.transformResponse(enrichedEntity);
    } catch (error) {
      ctx.throw(500, `Error fetching product variant: ${error.message}`);
    }
  },

  // Get variant pricing information
  async getPricing(ctx) {
    try {
      const { id } = ctx.params;
      const { currency = 'USD' } = ctx.query;

      const variant = await strapi.documents('api::product-variant.product-variant' as any).findOne({
        documentId: id,
        populate: {
          prices: {
            filters: {
              currency: currency as string,
              $or: [
                { ends_at: { $null: true } },
                { ends_at: { $gte: new Date() } }
              ]
            },
            sort: 'type:asc'
          }
        } as any
      });

      if (!variant) {
        return ctx.notFound('Product variant not found');
      }

      // Calculate effective price
      const effectivePrice = calculateEffectivePrice(variant.prices);
      
      return this.transformResponse({
        variant_id: variant.documentId || variant.id,
        sku: variant.sku,
        base_price: variant.price,
        currency: variant.currency,
        effective_price: effectivePrice,
        prices: variant.prices,
        calculated_at: new Date().toISOString()
      });
    } catch (error) {
      ctx.throw(500, `Error fetching variant pricing: ${error.message}`);
    }
  },

  // Get variant inventory status
  async getInventory(ctx) {
    try {
      const { id } = ctx.params;

      const variant = await strapi.documents('api::product-variant.product-variant' as any).findOne({
        documentId: id,
        populate: {
          inventory_levels: true
        } as any
      });

      if (!variant) {
        return ctx.notFound('Product variant not found');
      }

      // Calculate inventory metrics
      const inventoryMetrics = calculateInventoryMetrics(variant.inventory_levels);
      
      return this.transformResponse({
        variant_id: variant.documentId || variant.id,
        sku: variant.sku,
        stock_policy: variant.stock_policy,
        is_backorderable: variant.is_backorderable,
        ...(inventoryMetrics as any),
        calculated_at: new Date().toISOString()
      });
    } catch (error) {
      ctx.throw(500, `Error fetching variant inventory: ${error.message}`);
    }
  },

  // Check variant availability
  async checkAvailability(ctx) {
    try {
      const { id } = ctx.params;
      const { quantity = 1 } = ctx.query;

      const variant = await strapi.documents('api::product-variant.product-variant' as any).findOne({
        documentId: id,
        populate: {
          inventory_levels: true
        } as any
      });

      if (!variant) {
        return ctx.notFound('Product variant not found');
      }

      if (!variant.is_active) {
        return this.transformResponse({
          available: false,
          reason: 'variant_inactive',
          message: 'Product variant is not active'
        });
      }

      const requestedQuantity = parseInt(quantity as string);
      const inventoryMetrics = calculateInventoryMetrics(variant.inventory_levels);
      
      let available = false;
      let reason = '';
      let message = '';

      if (variant.stock_policy === 'no_track') {
        available = true;
        reason = 'no_tracking';
        message = 'Stock tracking disabled for this variant';
      } else if (variant.stock_policy === 'deny' && (inventoryMetrics as any).available < requestedQuantity) {
        available = false;
        reason = 'insufficient_stock';
        message = `Insufficient stock. Available: ${(inventoryMetrics as any).available}, Requested: ${requestedQuantity}`;
      } else if (variant.stock_policy === 'track') {
        if ((inventoryMetrics as any).available >= requestedQuantity) {
          available = true;
          reason = 'in_stock';
          message = 'Sufficient stock available';
        } else if (variant.is_backorderable) {
          available = true;
          reason = 'backorderable';
          message = 'Available for backorder';
        } else {
          available = false;
          reason = 'insufficient_stock';
          message = `Insufficient stock. Available: ${(inventoryMetrics as any).available}, Requested: ${requestedQuantity}`;
        }
      }

      return this.transformResponse({
        variant_id: variant.documentId || variant.id,
        sku: variant.sku,
        requested_quantity: requestedQuantity,
        available,
        reason,
        message,
        inventory: inventoryMetrics,
        checked_at: new Date().toISOString()
      });
    } catch (error) {
      ctx.throw(500, `Error checking variant availability: ${error.message}`);
    }
  },

  // Get variant by SKU
  async findBySku(ctx) {
    try {
      const { sku } = ctx.params;

      const variant = await strapi.documents('api::product-variant.product-variant' as any).findFirst({
        filters: {
          sku: sku
        },
        populate: {
          product: {
            populate: {
              media: {
                sort: 'position:asc'
              }
            }
          },
          prices: {
            filters: {
              $or: [
                { ends_at: { $null: true } },
                { ends_at: { $gte: new Date() } }
              ]
            },
            sort: 'type:asc'
          },
          inventory_levels: true,
          media: {
            sort: 'position:asc'
          }
        } as any
      });

      if (!variant) {
        return ctx.notFound('Product variant not found');
      }

      // Add computed fields
      const enrichedEntity = await enrichVariantWithMetrics(variant, strapi);
      
      return this.transformResponse(enrichedEntity);
    } catch (error) {
      ctx.throw(500, `Error fetching variant by SKU: ${error.message}`);
    }
  },

  // Custom method to activate variant
  async activate(ctx) {
    try {
      const { id } = ctx.params;
      
      const entity = await strapi.documents('api::product-variant.product-variant' as any).update({
        documentId: id,
        data: {
          is_active: true
        } as any
      });

      if (!entity) {
        return ctx.notFound('Product variant not found');
      }

      return this.transformResponse(entity);
    } catch (error) {
      ctx.throw(500, `Error activating variant: ${error.message}`);
    }
  },

  // Custom method to deactivate variant
  async deactivate(ctx) {
    try {
      const { id } = ctx.params;
      
      const entity = await strapi.documents('api::product-variant.product-variant' as any).update({
        documentId: id,
        data: {
          is_active: false
        } as any
      });

      if (!entity) {
        return ctx.notFound('Product variant not found');
      }

      return this.transformResponse(entity);
    } catch (error) {
      ctx.throw(500, `Error deactivating variant: ${error.message}`);
    }
  },

  // Get variants by status
  async getByStatus(ctx) {
    try {
      const { is_active = true } = ctx.query;

      const variants = await strapi.documents('api::product-variant.product-variant' as any).findMany({
        filters: {
          is_active: is_active === 'true'
        },
        populate: {
          product: {
            populate: {
              title: true
            }
          },
          prices: {
            filters: {
              $or: [
                { ends_at: { $null: true } },
                { ends_at: { $gte: new Date() } }
              ]
            }
          },
          inventory_levels: true
        } as any
      });

      const enrichedVariants = await enrichVariantsWithMetrics(variants, strapi);
      
      return this.transformResponse(enrichedVariants);
    } catch (error) {
      ctx.throw(500, `Error fetching variants by status: ${error.message}`);
    }
  }

}));
