/**
 * product controller
 */

import { factories } from '@strapi/strapi';

// Helper functions defined outside the controller
const enrichProductsWithMetrics = async function(products, controller) {
  if (!Array.isArray(products)) {
    return enrichProductWithMetrics(products, controller);
  }

  return Promise.all(products.map(product => enrichProductWithMetrics(product, controller)));
};

const enrichProductWithMetrics = async function(product, controller) {
  if (!product) return product;

  // Calculate average rating and review count
  const reviewStats = await calculateReviewStats(product.documentId || product.id);
  
  // Calculate availability
  const availability = await strapi.service('api::product.product').calculateAvailability(product.documentId || product.id);
  
  // Calculate price range
  const priceRange = calculatePriceRange(product.variants);
  
  return {
    ...product,
    review_stats: reviewStats,
    availability,
    price_range: priceRange,
    computed_at: new Date().toISOString()
  };
};

const calculateReviewStats = async function(productId) {
  try {
    const reviews = await strapi.documents('api::product-review.product-review' as any).findMany({
      filters: {
        product: {
          documentId: productId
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
    console.error('Error calculating review stats:', error);
    return {
      average_rating: 0,
      total_reviews: 0,
      rating_distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    };
  }
};

const calculatePriceRange = function(variants) {
  if (!variants || variants.length === 0) {
    return { min: 0, max: 0, currency: 'USD' };
  }

  const prices = variants.map((variant: any) => variant.price).filter(Boolean);
  
  if (prices.length === 0) {
    return { min: 0, max: 0, currency: 'USD' };
  }

  return {
    min: Math.min(...prices),
    max: Math.max(...prices),
    currency: variants[0].currency || 'USD'
  };
};

// Helper function to map pstatus to status for API responses
const mapPstatusToStatus = function(item: any) {
  if (item && typeof item === 'object') {
    // Map pstatus to status for API responses
    if (item.pstatus !== undefined) {
      item.status = item.pstatus;
      // Keep pstatus for admin panel
      // item.pstatus = item.pstatus;
    }
  }
  return item;
};

export default factories.createCoreController('api::product.product' as any, ({ strapi }) => ({

  // Override update method to handle pstatus to status mapping
  async update(ctx) {
    try {
      const { id } = ctx.params;
      const { data } = ctx.request.body;
      
      // Map status to pstatus for database storage
      if (data.status) {
        data.pstatus = data.status;
        // Remove status from data to avoid conflicts
        delete data.status;
      }
      
      // Ensure pstatus is valid
      if (data.pstatus && !['draft', 'active', 'inactive', 'archived', 'published'].includes(data.pstatus)) {
        return ctx.badRequest('Invalid status value');
      }
      
      // Use the default update method
      return await super.update(ctx);
    } catch (error) {
      ctx.throw(500, `Error updating product: ${error.message}`);
    }
  },

  // Override create method to handle pstatus to status mapping
  async create(ctx) {
    try {
      const { data } = ctx.request.body;
      
      // Map status to pstatus for database storage
      if (data.status) {
        data.pstatus = data.status;
        // Remove status from data to avoid conflicts
        delete data.status;
      }
      
      // Use the default create method
      return await super.create(ctx);
    } catch (error) {
      ctx.throw(500, `Error creating product: ${error.message}`);
    }
  },
  // Override default find method with enhanced population
  async find(ctx) {
    try {
      const { query } = ctx;
      
      // Enhanced default population
      if (!query.populate) {
        query.populate = {
          variants: {
            populate: {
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
            }
          },
          media: {
            sort: 'position:asc'
          },
          categories: {
            filters: { is_active: true },
            sort: 'position:asc'
          },
          reviews: {
            filters: { status: 'approved' },
            sort: 'createdAt:desc',
            limit: 5
          },
          attribute_values: {
            populate: {
              attribute: true
            }
          }
        };
      }

      const entities = await strapi.documents('api::product.product' as any).findMany(query);
      
      // Add computed fields
      const enrichedEntities = await enrichProductsWithMetrics(entities, this);
      
      // Map pstatus to status for API responses
      const mappedEntities = Array.isArray(enrichedEntities) 
        ? enrichedEntities.map(item => mapPstatusToStatus(item))
        : mapPstatusToStatus(enrichedEntities);
      
      return this.transformResponse(mappedEntities);
    } catch (error) {
      ctx.throw(500, `Error fetching products: ${error.message}`);
    }
  },

  // Override default findOne method - supports both integer ID and documentId
  async findOne(ctx) {
    try {
      const { id } = ctx.params;
      const { query } = ctx;

      if (!query.populate) {
        query.populate = {
          variants: {
            populate: {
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
            }
          },
          media: {
            sort: 'position:asc'
          },
          categories: {
            filters: { is_active: true }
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
          questions: {
            filters: { status: 'approved' },
            sort: 'createdAt:desc',
            populate: {
              answers: {
                filters: { status: 'approved' }
              },
              accepted_answer: true
            }
          },
          attribute_values: {
            populate: {
              attribute: true
            }
          },
          bundle_components: {
            populate: {
              component_product: true,
              component_variant: true
            }
          },
          relations_from: {
            populate: {
              related_product: {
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

      let entity;
      
      // Check if ID is a number (database ID) or string (documentId)
      const isNumericId = /^\d+$/.test(id);
      
      if (isNumericId) {
        // Use integer ID to find by database ID
        entity = await strapi.documents('api::product.product' as any).findFirst({
          filters: { id: parseInt(id) },
          ...query
        } as any);
      } else {
        // Use documentId (string format)
        entity = await strapi.documents('api::product.product' as any).findOne({
          documentId: id,
          ...query
        } as any);
      }

      if (!entity) {
        return ctx.notFound('Product not found');
      }

      // Add computed fields
      const enrichedEntity = await enrichProductWithMetrics(entity, this);
      
      // Map pstatus to status for API responses
      const mappedEntity = mapPstatusToStatus(enrichedEntity);
      
      return this.transformResponse(mappedEntity);
    } catch (error) {
      ctx.throw(500, `Error fetching product: ${error.message}`);
    }
  },

  // Custom method to get products with full details - supports both integer ID and documentId
  async findWithDetails(ctx) {
    try {
      const { id } = ctx.params;
      
      let entity;
      
      // Check if ID is a number (database ID) or string (documentId)
      const isNumericId = /^\d+$/.test(id);
      
      const populateConfig = {
        variants: {
          populate: {
            prices: true,
            inventory_levels: true,
            media: {
              sort: 'position:asc'
            }
          }
        },
        media: {
          sort: 'position:asc'
        },
        reviews: {
          filters: { status: 'approved' },
          populate: {
            replies: {
              filters: { status: 'approved' }
            }
          }
        },
        questions: {
          filters: { status: 'approved' },
          populate: {
            answers: {
              filters: { status: 'approved' }
            },
            accepted_answer: true
          }
        },
        categories: true,
        attribute_values: {
          populate: {
            attribute: true
          }
        },
        bundle_components: {
          populate: {
            component_product: {
              populate: {
                media: {
                  sort: 'position:asc',
                  limit: 1
                }
              }
            },
            component_variant: {
              populate: {
                prices: true
              }
            }
          }
        }
      };
      
      if (isNumericId) {
        // Use integer ID to find by database ID
        entity = await strapi.documents('api::product.product' as any).findFirst({
          filters: { id: parseInt(id) },
          populate: populateConfig
        } as any);
      } else {
        // Use documentId (string format)
        entity = await strapi.documents('api::product.product' as any).findOne({
          documentId: id,
          populate: populateConfig
        } as any);
      }

      if (!entity) {
        return ctx.notFound('Product not found');
      }

      // Add computed fields and metrics
      const enrichedEntity = await enrichProductWithMetrics(entity, this);
      
      return this.transformResponse(enrichedEntity);
    } catch (error) {
      ctx.throw(500, `Error fetching product details: ${error.message}`);
    }
  },

  // Enhanced search method with filters and sorting
  async search(ctx) {
    try {
      const { 
        query: searchQuery, 
        category, 
        priceMin, 
        priceMax, 
        rating, 
        inStock, 
        brand,
        sortBy = 'relevance',
        page = 1,
        pageSize = 20
      } = ctx.query;
      
      if (!searchQuery) {
        return ctx.badRequest('Search query is required');
      }

      let filters: any = {
        $or: [
          { title: { $containsi: searchQuery as string } },
          { short_description: { $containsi: searchQuery as string } },
          { long_description: { $containsi: searchQuery as string } },
          { tags: { $containsi: searchQuery as string } },
          { brand: { $containsi: searchQuery as string } }
        ],
        status: 'active'
      };

      // Add category filter
      if (category) {
        filters.categories = {
          slug: category
        };
      }

      // Add brand filter
      if (brand) {
        filters.brand = { $containsi: brand as string };
      }

      // Add price filter
      if (priceMin || priceMax) {
        filters.variants = {
          price: {}
        };
        if (priceMin) filters.variants.price.$gte = parseFloat(priceMin as string);
        if (priceMax) filters.variants.price.$lte = parseFloat(priceMax as string);
      }

      // Define sorting
      let sort: any = {};
      switch (sortBy) {
        case 'price_asc':
          sort = { 'variants.price': 'asc' };
          break;
        case 'price_desc':
          sort = { 'variants.price': 'desc' };
          break;
        case 'rating':
          sort = { score_metrics: 'desc' };
          break;
        case 'newest':
          sort = { createdAt: 'desc' };
          break;
        case 'title':
          sort = { title: 'asc' };
          break;
        default:
          sort = { createdAt: 'desc' };
      }

      const entities = await strapi.documents('api::product.product' as any).findMany({
        filters,
        sort,
        pagination: {
          page: parseInt(page as string),
          pageSize: parseInt(pageSize as string)
        },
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
              inventory_levels: true
            }
          },
          media: {
            sort: 'position:asc',
            limit: 1
          },
          categories: true,
          reviews: {
            filters: { status: 'approved' }
          }
        } as any
      });

      // Add computed fields
      const entitiesArray = Array.isArray(entities) ? entities : (entities as any).data || [];
      const entitiesMeta = Array.isArray(entities) ? null : (entities as any).meta;
      const enrichedEntities = await enrichProductsWithMetrics(entitiesArray, this);
      
      return this.transformResponse({
        data: enrichedEntities,
        meta: entitiesMeta || { 
          pagination: { 
            page: parseInt(page as string), 
            pageSize: parseInt(pageSize as string),
            total: enrichedEntities.length 
          } 
        }
      });
    } catch (error) {
      ctx.throw(500, `Error searching products: ${error.message}`);
    }
  },

  // Get product reviews with pagination and sorting
  async getReviews(ctx) {
    try {
      const { id } = ctx.params;
      const { page = 1, pageSize = 10, sortBy = 'newest' } = ctx.query;

      let sort: any = {};
      switch (sortBy) {
        case 'rating_high':
          sort = { rating: 'desc' };
          break;
        case 'rating_low':
          sort = { rating: 'asc' };
          break;
        case 'helpful':
          sort = { helpful_count: 'desc' };
          break;
        default:
          sort = { createdAt: 'desc' };
      }

      const reviews = await strapi.documents('api::product-review.product-review' as any).findMany({
        filters: {
          product: id,
          status: 'approved'
        },
        sort,
        pagination: {
          page: parseInt(page as string),
          pageSize: parseInt(pageSize as string)
        },
        populate: {
          replies: {
            filters: { status: 'approved' }
          }
        } as any
      });

      return this.transformResponse(reviews);
    } catch (error) {
      ctx.throw(500, `Error fetching product reviews: ${error.message}`);
    }
  },

  // Get product Q&A
  async getQuestions(ctx) {
    try {
      const { id } = ctx.params;
      const { page = 1, pageSize = 10 } = ctx.query;

      const questions = await strapi.documents('api::product-question.product-question' as any).findMany({
        filters: {
          product: id,
          status: 'approved',
          parent: { $null: true } // Only top-level questions
        },
        sort: 'createdAt:desc',
        pagination: {
          page: parseInt(page as string),
          pageSize: parseInt(pageSize as string)
        },
        populate: {
          answers: {
            filters: { status: 'approved' }
          },
          accepted_answer: true
        } as any
      });

      return this.transformResponse(questions);
    } catch (error) {
      ctx.throw(500, `Error fetching product questions: ${error.message}`);
    }
  },

  // Get related products
  async getRelatedProducts(ctx) {
    try {
      const { id } = ctx.params;
      const { limit = 5 } = ctx.query;

      const relations = await strapi.documents('api::product-relation.product-relation' as any).findMany({
        filters: {
          product: id
        },
        populate: {
          related_product: {
            populate: {
              media: {
                sort: 'position:asc',
                limit: 1
              },
              variants: {
                populate: {
                  prices: {
                    filters: {
                      $or: [
                        { ends_at: { $null: true } },
                        { ends_at: { $gte: new Date() } }
                      ]
                    }
                  }
                }
              }
            }
          }
        } as any
      });

      const relatedProducts = relations.map((rel: any) => rel.related_product).slice(0, parseInt(limit as string));
      
      return this.transformResponse(relatedProducts);
    } catch (error) {
      ctx.throw(500, `Error fetching related products: ${error.message}`);
    }
  },

  // Update product status
  async updateStatus(ctx) {
    try {
      const { id } = ctx.params;
      const { status } = ctx.request.body;
      
      if (!status) {
        return ctx.badRequest('Status is required');
      }
      
      if (!['draft', 'active', 'inactive', 'archived', 'published'].includes(status)) {
        return ctx.badRequest('Invalid status value. Must be one of: draft, active, inactive, archived, published');
      }
      
      // Check if ID is a number (database ID) or string (documentId)
      const isNumericId = /^\d+$/.test(id);
      
      let entity;
      if (isNumericId) {
        // Use integer ID to find by database ID
        entity = await strapi.documents('api::product.product' as any).findFirst({
          filters: { id: parseInt(id) }
        } as any);
      } else {
        // Use documentId (string format)
        entity = await strapi.documents('api::product.product' as any).findOne({
          documentId: id
        } as any);
      }
      
      if (!entity) {
        return ctx.notFound('Product not found');
      }
      
      // Use direct database update to bypass Strapi validation
      const db = strapi.db;
      const result = await db.query('api::product.product').update({
        where: { id: entity.id },
        data: { status }
      });
      
      // Fetch the updated entity
      const updatedEntity = await strapi.documents('api::product.product' as any).findOne({
        documentId: entity.documentId
      } as any);
      
      return this.transformResponse(updatedEntity);
    } catch (error) {
      console.error('Status update error:', error);
      ctx.throw(500, `Error updating product status: ${error.message}`);
    }
  },

  // Get products by status
  async getByStatus(ctx) {
    try {
      const { status } = ctx.query;
      
      if (!status) {
        return ctx.badRequest('Status parameter is required');
      }
      
      if (!['draft', 'active', 'inactive', 'archived', 'published'].includes(status as string)) {
        return ctx.badRequest('Invalid status value. Must be one of: draft, active, inactive, archived, published');
      }
      
      const entities = await strapi.documents('api::product.product' as any).findMany({
        filters: { status: status as string },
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
      
      // Add computed fields
      const enrichedEntities = await enrichProductsWithMetrics(entities, this);
      
      return this.transformResponse(enrichedEntities);
    } catch (error) {
      ctx.throw(500, `Error fetching products by status: ${error.message}`);
    }
  }
}));
