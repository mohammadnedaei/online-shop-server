/**
 * product router
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreRouter('api::product.product', {
  config: {
    find: {
      middlewares: ['api::product.populate-defaults']
    },
    findOne: {
      middlewares: ['api::product.populate-defaults']
    }
  }
});

// Add custom routes
export const customRoutes = {
  routes: [
    {
      method: 'GET',
      path: '/products/search',
      handler: 'product.search',
      config: {
        policies: [],
        middlewares: [],
        description: 'Search products with advanced filters and sorting'
      }
    },
    {
      method: 'GET',
      path: '/products/:id/details',
      handler: 'product.findWithDetails',
      config: {
        policies: [],
        middlewares: [],
        description: 'Get product with full details including reviews, questions, and relations'
      }
    },
    {
      method: 'GET',
      path: '/products/:id/reviews',
      handler: 'product.getReviews',
      config: {
        policies: [],
        middlewares: [],
        description: 'Get product reviews with pagination and sorting'
      }
    },
    {
      method: 'GET',
      path: '/products/:id/questions',
      handler: 'product.getQuestions',
      config: {
        policies: [],
        middlewares: [],
        description: 'Get product Q&A with pagination'
      }
    },
    {
      method: 'GET',
      path: '/products/:id/related',
      handler: 'product.getRelatedProducts',
      config: {
        policies: [],
        middlewares: [],
        description: 'Get related products'
      }
    },
    {
      method: 'GET',
      path: '/products/:id/availability',
      handler: async (ctx) => {
        try {
          const { id } = ctx.params;
          const availability = await strapi.service('api::product.product').calculateAvailability(id);
          ctx.body = availability;
        } catch (error) {
          ctx.throw(500, `Error fetching product availability: ${error.message}`);
        }
      },
      config: {
        policies: [],
        middlewares: [],
        description: 'Get product availability and stock information'
      }
    },
    {
      method: 'GET',
      path: '/products/:id/variants-with-stock',
      handler: async (ctx) => {
        try {
          const { id } = ctx.params;
          const variants = await strapi.service('api::product.product').getVariantsWithStock(id);
          ctx.body = variants;
        } catch (error) {
          ctx.throw(500, `Error fetching product variants: ${error.message}`);
        }
      },
      config: {
        policies: [],
        middlewares: [],
        description: 'Get product variants with stock information'
      }
    },
    {
      method: 'POST',
      path: '/products/variants/:variantId/reserve',
      handler: async (ctx) => {
        try {
          const { variantId } = ctx.params;
          const { quantity, orderId } = ctx.request.body;
          
          if (!quantity || quantity <= 0) {
            return ctx.badRequest('Valid quantity is required');
          }
          
          const result = await strapi.service('api::product.product').reserveInventory(variantId, quantity, orderId);
          ctx.body = result;
        } catch (error) {
          ctx.throw(400, error.message);
        }
      },
      config: {
        policies: [],
        middlewares: [],
        description: 'Reserve inventory for a product variant'
      }
    }
  ]
};
