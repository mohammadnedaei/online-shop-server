/**
 * product-review controller
 */

import { factories } from '@strapi/strapi';

// Helper function to calculate review statistics
function calculateReviewStats(reviews) {
  if (!reviews || reviews.length === 0) {
    return {
      total_reviews: 0,
      average_rating: 0,
      rating_distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      percentage_distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    };
  }

  const totalReviews = reviews.length;
  const totalRating = reviews.reduce((sum: number, review: any) => sum + (review.rating || 0), 0);
  const averageRating = totalRating / totalReviews;

  const ratingDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  reviews.forEach((review: any) => {
    if (review.rating) {
      ratingDistribution[review.rating]++;
    }
  });

  const percentageDistribution = {
    1: totalReviews > 0 ? Math.round((ratingDistribution[1] / totalReviews) * 100) : 0,
    2: totalReviews > 0 ? Math.round((ratingDistribution[2] / totalReviews) * 100) : 0,
    3: totalReviews > 0 ? Math.round((ratingDistribution[3] / totalReviews) * 100) : 0,
    4: totalReviews > 0 ? Math.round((ratingDistribution[4] / totalReviews) * 100) : 0,
    5: totalReviews > 0 ? Math.round((ratingDistribution[5] / totalReviews) * 100) : 0
  };

  return {
    total_reviews: totalReviews,
    average_rating: Math.round(averageRating * 10) / 10,
    rating_distribution: ratingDistribution,
    percentage_distribution: percentageDistribution,
    calculated_at: new Date().toISOString()
  };
}

export default factories.createCoreController('api::product-review.product-review' as any, ({ strapi }) => ({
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
          variant: {
            populate: {
              sku: true
            }
          },
          replies: {
            filters: { status: 'approved' },
            sort: 'createdAt:asc'
          }
        };
      }

      // Default to approved reviews only for public queries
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

      const entities = await strapi.documents('api::product-review.product-review' as any).findMany(query);
      
      return this.transformResponse(entities);
    } catch (error) {
      ctx.throw(500, `Error fetching product reviews: ${error.message}`);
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

      if (!data.rating || data.rating < 1 || data.rating > 5) {
        return ctx.badRequest('Rating must be between 1 and 5');
      }

      if (!data.author_email) {
        return ctx.badRequest('Author email is required');
      }

      // Check for duplicate review from same email for same product/variant
      const existingReview = await strapi.documents('api::product-review.product-review' as any).findFirst({
        filters: {
          product: data.product,
          variant: data.variant || { $null: true },
          author_email: data.author_email
        }
      });

      if (existingReview) {
        return ctx.badRequest('You have already reviewed this product/variant');
      }

      // Set default status to pending
      data.status = 'pending';

      const entity = await strapi.documents('api::product-review.product-review' as any).create({
        data
      });

      return this.transformResponse(entity);
    } catch (error) {
      ctx.throw(500, `Error creating review: ${error.message}`);
    }
  },

  // Custom method to approve review
  async approve(ctx) {
    try {
      const { id } = ctx.params;
      
      const entity = await strapi.documents('api::product-review.product-review' as any).update({
        documentId: id,
        data: {
          status: 'approved'
        } as any
      });

      if (!entity) {
        return ctx.notFound('Review not found');
      }

      return this.transformResponse(entity);
    } catch (error) {
      ctx.throw(500, `Error approving review: ${error.message}`);
    }
  },

  // Custom method to reject review
  async reject(ctx) {
    try {
      const { id } = ctx.params;
      const { moderation_notes } = ctx.request.body;
      
      const entity = await strapi.documents('api::product-review.product-review' as any).update({
        documentId: id,
        data: {
          status: 'rejected',
          moderation_notes
        } as any
      });

      if (!entity) {
        return ctx.notFound('Review not found');
      }

      return this.transformResponse(entity);
    } catch (error) {
      ctx.throw(500, `Error rejecting review: ${error.message}`);
    }
  },

  // Flag review for moderation
  async flag(ctx) {
    try {
      const { id } = ctx.params;
      const { reason, reporter_email } = ctx.request.body;

      if (!reason) {
        return ctx.badRequest('Reason for flagging is required');
      }

      const review = await strapi.documents('api::product-review.product-review' as any).findOne({
        documentId: id
      });

      if (!review) {
        return ctx.notFound('Review not found');
      }

      // Add to reports
      const reports = review.reports || [];
      reports.push({
        reason,
        reporter_email,
        flagged_at: new Date().toISOString()
      });

      const entity = await strapi.documents('api::product-review.product-review' as any).update({
        documentId: id,
        data: {
          status: 'flagged',
          reports
        } as any
      });

      return this.transformResponse({
        success: true,
        message: 'Review flagged for moderation'
      });
    } catch (error) {
      ctx.throw(500, `Error flagging review: ${error.message}`);
    }
  },

  // Mark review as helpful
  async markHelpful(ctx) {
    try {
      const { id } = ctx.params;

      const review = await strapi.documents('api::product-review.product-review' as any).findOne({
        documentId: id
      });

      if (!review) {
        return ctx.notFound('Review not found');
      }

      const entity = await strapi.documents('api::product-review.product-review' as any).update({
        documentId: id,
        data: {
          helpful_count: (review.helpful_count || 0) + 1
        } as any
      });

      return this.transformResponse(entity);
    } catch (error) {
      ctx.throw(500, `Error marking review as helpful: ${error.message}`);
    }
  },

  // Reply to a review
  async reply(ctx) {
    try {
      const { id } = ctx.params;
      const { body, author_name, author_email } = ctx.request.body;

      if (!body) {
        return ctx.badRequest('Reply body is required');
      }

      if (!author_email) {
        return ctx.badRequest('Author email is required');
      }

      const parentReview = await strapi.documents('api::product-review.product-review' as any).findOne({
        documentId: id
      });

      if (!parentReview) {
        return ctx.notFound('Parent review not found');
      }

      const reply = await strapi.documents('api::product-review.product-review' as any).create({
        data: {
          product: parentReview.product,
          variant: parentReview.variant,
          parent: id,
          body,
          author_name,
          author_email,
          rating: null, // Replies don't have ratings
          status: 'pending' // Replies also need moderation
        } as any
      });

      return this.transformResponse(reply);
    } catch (error) {
      ctx.throw(500, `Error creating reply: ${error.message}`);
    }
  },

  // Get review statistics for a product
  async getProductStats(ctx) {
    try {
      const { productId } = ctx.params;
      const { variant } = ctx.query;

      let filters: any = {
        product: productId,
        status: 'approved',
        parent: { $null: true } // Only top-level reviews, not replies
      };

      if (variant) {
        filters.variant = variant;
      }

      const reviews = await strapi.documents('api::product-review.product-review' as any).findMany({
        filters
      });

      const stats = calculateReviewStats(reviews);
      
      return this.transformResponse(stats);
    } catch (error) {
      ctx.throw(500, `Error fetching review statistics: ${error.message}`);
    }
  },

  // Get reviews for moderation
  async getModerationQueue(ctx) {
    try {
      const { status = 'pending', page = 1, pageSize = 20 } = ctx.query;

      const reviews = await strapi.documents('api::product-review.product-review' as any).findMany({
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
          },
          variant: {
            populate: {
              sku: true
            }
          },
          parent: true
        } as any
      });

      return this.transformResponse(reviews);
    } catch (error) {
      ctx.throw(500, `Error fetching moderation queue: ${error.message}`);
    }
  },

}));
