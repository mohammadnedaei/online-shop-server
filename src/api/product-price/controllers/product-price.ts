/**
 * product-price controller
 */

import { factories } from '@strapi/strapi';

// Helper function to calculate effective prices by variant
function calculateEffectivePricesByVariant(prices) {
  const pricesByVariant = prices.reduce((acc, price) => {
    const variantId = price.variant.documentId || price.variant.id;
    if (!acc[variantId]) {
      acc[variantId] = [];
    }
    acc[variantId].push(price);
    return acc;
  }, {});

  return Object.entries(pricesByVariant).map(([variantId, variantPrices]: [string, any[]]) => {
    // Price priority: promo > sale > base
    const activePromo = variantPrices.find(p => p.type === 'promo');
    const activeSale = variantPrices.find(p => p.type === 'sale');
    const basePrice = variantPrices.find(p => p.type === 'base');
    
    const effectivePrice = activePromo || activeSale || basePrice || variantPrices[0];
    
    return {
      variant_id: variantId,
      variant: variantPrices[0].variant,
      effective_price: effectivePrice,
      all_prices: variantPrices,
      has_promotion: !!activePromo,
      has_sale: !!activeSale,
      calculated_at: new Date().toISOString()
    };
  });
}

// Helper function to analyze price history
function analyzePriceHistory(prices) {
  if (!prices || prices.length === 0) {
    return {
      prices: [],
      analysis: {
        total_changes: 0,
        price_trend: 'stable',
        lowest_price: null,
        highest_price: null,
        current_price: null
      }
    };
  }

  const sortedPrices = prices.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  const amounts = sortedPrices.map(p => p.amount);
  
  const analysis = {
    total_changes: prices.length,
    price_trend: calculatePriceTrend(amounts),
    lowest_price: Math.min(...amounts),
    highest_price: Math.max(...amounts),
    current_price: sortedPrices[sortedPrices.length - 1]?.amount || null,
    average_price: amounts.reduce((sum, price) => sum + price, 0) / amounts.length
  };

  return {
    prices: sortedPrices,
    analysis
  };
}

// Helper function to calculate price trend
function calculatePriceTrend(amounts) {
  if (amounts.length < 2) return 'stable';
  
  const recent = amounts.slice(-5); // Last 5 price changes
  const increasing = recent.filter((price, index) => index > 0 && price > recent[index - 1]).length;
  const decreasing = recent.filter((price, index) => index > 0 && price < recent[index - 1]).length;
  
  if (increasing > decreasing) return 'increasing';
  if (decreasing > increasing) return 'decreasing';
  return 'stable';
}

export default factories.createCoreController('api::product-price.product-price' as any, ({ strapi }) => ({
  // Override default find method with enhanced filtering
  async find(ctx) {
    try {
      const { query } = ctx;
      
      // Enhanced default population
      if (!query.populate) {
        query.populate = {
          variant: {
            populate: {
              product: {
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

      // Filter for active prices by default
      if (!query.filters) {
        query.filters = {
          $or: [
            { ends_at: { $null: true } },
            { ends_at: { $gte: new Date() } }
          ]
        };
      }

      const entities = await strapi.documents('api::product-price.product-price' as any).findMany(query);
      
      return this.transformResponse(entities);
    } catch (error) {
      ctx.throw(500, `Error fetching product prices: ${error.message}`);
    }
  },

  // Get effective prices for variants
  async getEffectivePrices(ctx) {
    try {
      const { variantIds, currency = 'USD' } = ctx.query;
      
      if (!variantIds) {
        return ctx.badRequest('Variant IDs are required');
      }

      const variantIdArray = Array.isArray(variantIds) ? variantIds : [variantIds];
      
      const prices = await strapi.documents('api::product-price.product-price' as any).findMany({
        filters: {
          variant: { $in: variantIdArray },
          currency: currency as string,
          $or: [
            { ends_at: { $null: true } },
            { ends_at: { $gte: new Date() } }
          ]
        },
        populate: {
          variant: true
        } as any
      });

      // Group prices by variant and calculate effective price
      const effectivePrices = calculateEffectivePricesByVariant(prices);
      
      return this.transformResponse(effectivePrices);
    } catch (error) {
      ctx.throw(500, `Error fetching effective prices: ${error.message}`);
    }
  },

  // Get price history for a variant
  async getPriceHistory(ctx) {
    try {
      const { variantId } = ctx.params;
      const { currency = 'USD', limit = 50 } = ctx.query;

      const prices = await strapi.documents('api::product-price.product-price' as any).findMany({
        filters: {
          variant: variantId,
          currency: currency as string
        },
        sort: 'createdAt:desc',
        pagination: {
          pageSize: parseInt(limit as string)
        },
        populate: {
          variant: {
            populate: {
              product: true
            }
          }
        } as any
      });

      // Add price change analysis
      const priceHistory = analyzePriceHistory(prices);
      
      return this.transformResponse(priceHistory);
    } catch (error) {
      ctx.throw(500, `Error fetching price history: ${error.message}`);
    }
  },

  // Create promotional price
  async createPromotion(ctx) {
    try {
      const { variantId, amount, currency, starts_at, ends_at, source } = ctx.request.body;

      if (!variantId || !amount || !currency) {
        return ctx.badRequest('Variant ID, amount, and currency are required');
      }

      // Validate dates
      if (starts_at && ends_at && new Date(starts_at) >= new Date(ends_at)) {
        return ctx.badRequest('Start date must be before end date');
      }

      const promoPrice = await strapi.documents('api::product-price.product-price' as any).create({
        data: {
          variant: variantId,
          amount: parseFloat(amount),
          currency,
          type: 'promo',
          starts_at: starts_at ? new Date(starts_at) : new Date(),
          ends_at: ends_at ? new Date(ends_at) : null,
          source: source || 'manual'
        } as any
      });

      return this.transformResponse(promoPrice);
    } catch (error) {
      ctx.throw(500, `Error creating promotional price: ${error.message}`);
    }
  },

}));
