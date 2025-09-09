/**
 * product-variant router
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreRouter('api::product-variant.product-variant' as any);

// Add custom routes
export const customRoutes = {
  routes: [
    {
      method: 'GET',
      path: '/product-variants/sku/:sku',
      handler: 'product-variant.findBySku',
      config: {
        policies: [],
        middlewares: [],
        description: 'Find product variant by SKU'
      }
    },
    {
      method: 'GET',
      path: '/product-variants/:id/pricing',
      handler: 'product-variant.getPricing',
      config: {
        policies: [],
        middlewares: [],
        description: 'Get variant pricing information'
      }
    },
    {
      method: 'GET',
      path: '/product-variants/:id/inventory',
      handler: 'product-variant.getInventory',
      config: {
        policies: [],
        middlewares: [],
        description: 'Get variant inventory status'
      }
    },
    {
      method: 'GET',
      path: '/product-variants/:id/availability',
      handler: 'product-variant.checkAvailability',
      config: {
        policies: [],
        middlewares: [],
        description: 'Check variant availability for specific quantity'
      }
    }
  ]
};