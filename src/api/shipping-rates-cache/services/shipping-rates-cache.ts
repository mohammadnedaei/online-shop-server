/**
 * shipping-rates-cache service
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreService('api::shipping-rates-cache.shipping-rates-cache' as any, ({ strapi }) => ({
  // Get cached rate
  async getCachedRate(key) {
    const cached = await strapi.entityService.findMany('api::shipping-rates-cache.shipping-rates-cache' as any, {
      filters: { key },
      limit: 1
    });

    if (Array.isArray(cached) && cached.length > 0) {
      const rate = cached[0] as any;
      if (new Date(rate.expires_at) > new Date()) {
        return rate.response;
      } else {
        // Clean up expired cache
        await strapi.entityService.delete('api::shipping-rates-cache.shipping-rates-cache' as any, rate.id);
      }
    }

    return null;
  },

  // Cache rate
  async cacheRate(key, response, ttlMinutes = 60) {
    const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);
    
    return await strapi.entityService.create('api::shipping-rates-cache.shipping-rates-cache' as any, {
      data: {
        key,
        response,
        expires_at: expiresAt.toISOString()
      }
    });
  },

  // Clean expired cache
  async cleanExpiredCache() {
    const now = new Date().toISOString();
    const expired = await strapi.entityService.findMany('api::shipping-rates-cache.shipping-rates-cache' as any, {
      filters: {
        expires_at: {
          $lt: now
        }
      }
    });

    if (Array.isArray(expired)) {
      for (const item of expired) {
        await strapi.entityService.delete('api::shipping-rates-cache.shipping-rates-cache' as any, (item as any).id);
      }
    }

    return { cleaned: Array.isArray(expired) ? expired.length : 0 };
  }
}));
