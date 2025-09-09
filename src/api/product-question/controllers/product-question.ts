/**
 * product-question controller
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreController('api::product-question.product-question' as any, ({ strapi }) => ({
  // Override default find method with enhanced filtering
  async find(ctx) {
    try {
      const { query } = ctx;
      
      // Enhanced default population
      if (!query.populate) {
        query.populate = {
          product: {
            populate: {
              title: true,
              media: {
                sort: 'position:asc',
                limit: 1
              }
            }
          },
          accepted_answer: true,
          answers: {
            filters: { status: 'approved' },
            sort: 'createdAt:asc'
          }
        };
      }

      // Default to approved questions only for public queries
      if (!query.filters || !(query.filters as any).status) {
        query.filters = {
          ...((query.filters as any) || {}),
          status: 'approved'
        };
      }

      // Default sorting by creation date (newest first)
      if (!query.sort) {
        query.sort = 'createdAt:desc';
      }

      const entities = await strapi.documents('api::product-question.product-question' as any).findMany(query);
      
      return this.transformResponse(entities);
    } catch (error) {
      ctx.throw(500, `Error fetching product questions: ${error.message}`);
    }
  },

  // Override create method with validation
  async create(ctx) {
    try {
      const { data } = ctx.request.body;

      // Validation
      if (!data.product) {
        return ctx.badRequest('Product is required');
      }

      if (!data.title || !data.body) {
        return ctx.badRequest('Title and body are required');
      }

      if (!data.author_email) {
        return ctx.badRequest('Author email is required');
      }

      // Set default status to pending
      data.status = 'pending';

      const entity = await strapi.documents('api::product-question.product-question' as any).create({
        data
      });

      return this.transformResponse(entity);
    } catch (error) {
      ctx.throw(500, `Error creating question: ${error.message}`);
    }
  },

  // Custom method to approve question
  async approve(ctx) {
    try {
      const { id } = ctx.params;
      
      const entity = await strapi.documents('api::product-question.product-question' as any).update({
        documentId: id,
        data: {
          status: 'approved'
        } as any
      });

      if (!entity) {
        return ctx.notFound('Question not found');
      }

      return this.transformResponse(entity);
    } catch (error) {
      ctx.throw(500, `Error approving question: ${error.message}`);
    }
  },

  // Custom method to reject question
  async reject(ctx) {
    try {
      const { id } = ctx.params;
      const { moderation_notes } = ctx.request.body;
      
      const entity = await strapi.documents('api::product-question.product-question' as any).update({
        documentId: id,
        data: {
          status: 'rejected',
          moderation_notes
        } as any
      });

      if (!entity) {
        return ctx.notFound('Question not found');
      }

      return this.transformResponse(entity);
    } catch (error) {
      ctx.throw(500, `Error rejecting question: ${error.message}`);
    }
  },

  // Get questions for moderation
  async getModerationQueue(ctx) {
    try {
      const { status = 'pending', page = 1, pageSize = 20 } = ctx.query;

      const questions = await strapi.documents('api::product-question.product-question' as any).findMany({
        filters: {
          status: status as string
        },
        sort: 'createdAt:desc',
        pagination: {
          page: parseInt(page as string),
          pageSize: parseInt(pageSize as string)
        },
        populate: {
          product: {
            populate: {
              title: true
            }
          }
        } as any
      });

      return this.transformResponse(questions);
    } catch (error) {
      ctx.throw(500, `Error fetching moderation queue: ${error.message}`);
    }
  }
}));
