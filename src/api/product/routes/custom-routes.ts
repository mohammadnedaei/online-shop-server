/**
 * Custom product routes
 */

export default {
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
    },
    {
      method: 'PUT',
      path: '/products/:id/status',
      handler: 'product.updateStatus',
      config: {
        policies: [],
        middlewares: [],
        description: 'Update product status (draft, active, inactive, archived, published)'
      }
    },
    {
      method: 'GET',
      path: '/products/by-status',
      handler: 'product.getByStatus',
      config: {
        policies: [],
        middlewares: [],
        description: 'Get products filtered by status'
      }
    },
    {
      method: 'GET',
      path: '/products/:id/status',
      handler: async (ctx) => {
        try {
          const { id } = ctx.params;
          
          // Check if ID is a number (database ID) or string (documentId)
          const isNumericId = /^\d+$/.test(id);
          
          let entity;
          if (isNumericId) {
            entity = await strapi.documents('api::product.product' as any).findFirst({
              filters: { id: parseInt(id) }
            } as any);
          } else {
            entity = await strapi.documents('api::product.product' as any).findOne({
              documentId: id
            } as any);
          }
          
          if (!entity) {
            return ctx.notFound('Product not found');
          }
          
          ctx.body = {
            id: entity.id,
            documentId: entity.documentId,
            title: entity.title,
            status: entity.status,
            currentStatus: entity.status
          };
        } catch (error) {
          ctx.throw(500, `Error fetching product status: ${error.message}`);
        }
      },
      config: {
        policies: [],
        middlewares: [],
        description: 'Get current product status for debugging'
      }
    }
  ]
};
