/**
 * shipping controller
 */

export default {
  // Calculate shipping rates
  async calculateRates(ctx) {
    const { origin, destination, weight, items, currency = 'USD' } = ctx.request.body;

    if (!origin || !destination || !weight) {
      return ctx.badRequest('Missing required parameters: origin, destination, weight');
    }

    try {
      const { strapi } = ctx;
      
      // Generate cache key
      const cacheKey = strapi.service('api::shipping.shipping').generateCacheKey({
        origin,
        destination,
        weight,
        items,
        currency
      });

      // Check cache first
      const cachedRates = await strapi.service('api::shipping-rates-cache.shipping-rates-cache').getCachedRate(cacheKey);
      if (cachedRates) {
        return ctx.ok(cachedRates);
      }

      // Calculate rates
      const rates = await strapi.service('api::shipping.shipping').calculateShippingRates({
        origin,
        destination,
        weight,
        items,
        currency
      });

      // Cache the results
      await strapi.service('api::shipping-rates-cache.shipping-rates-cache').cacheRate(cacheKey, rates);

      return ctx.ok(rates);
    } catch (error) {
      strapi.log.error('Error calculating shipping rates:', error);
      return ctx.internalServerError('Failed to calculate shipping rates');
    }
  },

  // Get available shipping methods
  async getMethods(ctx) {
    try {
      const { strapi } = ctx;
      
      const methods = await strapi.entityService.findMany('api::shipping-method.shipping-method' as any, {
        filters: { is_active: true }
      });

      return ctx.ok(methods);
    } catch (error) {
      strapi.log.error('Error getting shipping methods:', error);
      return ctx.internalServerError('Failed to get shipping methods');
    }
  }
};
