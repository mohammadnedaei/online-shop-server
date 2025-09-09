/**
 * product-category controller
 */

import { factories } from '@strapi/strapi';

// Helper function to enrich categories with computed metrics
async function enrichCategoriesWithMetrics(categories, strapi) {
  if (!Array.isArray(categories)) {
    return enrichCategoryWithMetrics(categories, strapi);
  }

  return Promise.all(categories.map(category => enrichCategoryWithMetrics(category, strapi)));
}

// Helper function to enrich single category with computed metrics
async function enrichCategoryWithMetrics(category, strapi) {
  if (!category) return category;

  // Count products in this category
  const productCount = await strapi.documents('api::product.product' as any).count({
    filters: {
      categories: category.documentId || category.id,
      status: 'active'
    }
  });

  // Count subcategories
  const subcategoryCount = await strapi.documents('api::product-category.product-category' as any).count({
    filters: {
      parent: category.documentId || category.id,
      is_active: true
    }
  });

  return {
    ...category,
    metrics: {
      product_count: productCount,
      subcategory_count: subcategoryCount,
      computed_at: new Date().toISOString()
    }
  };
}

// Helper function to build category tree
function buildCategoryTree(categories, maxDepth) {
  const categoryMap = new Map();
  const roots = [];

  // Create map of all categories
  categories.forEach(cat => {
    categoryMap.set(cat.documentId || cat.id, { ...cat, children: [] });
  });

  // Build tree structure
  categories.forEach(cat => {
    const categoryNode = categoryMap.get(cat.documentId || cat.id);
    
    if (!cat.parent) {
      roots.push(categoryNode);
    } else {
      const parentNode = categoryMap.get(cat.parent.documentId || cat.parent.id);
      if (parentNode) {
        parentNode.children.push(categoryNode);
      }
    }
  });

  // Limit depth if specified
  if (maxDepth > 0) {
    limitTreeDepth(roots, maxDepth, 1);
  }

  return roots;
}

// Helper function to limit tree depth
function limitTreeDepth(nodes, maxDepth, currentDepth) {
  nodes.forEach(node => {
    if (currentDepth >= maxDepth) {
      node.children = [];
    } else if (node.children && node.children.length > 0) {
      limitTreeDepth(node.children, maxDepth, currentDepth + 1);
    }
  });
}

// Helper function to calculate category statistics
async function calculateCategoryStats(categoryIds, strapi) {
  const products = await strapi.documents('api::product.product' as any).findMany({
    filters: {
      categories: { $in: categoryIds },
      status: 'active'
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
      reviews: {
        filters: { status: 'approved' }
      }
    } as any
  });

  const stats = {
    total_products: products.length,
    total_variants: 0,
    price_range: { min: null, max: null, currency: 'USD' },
    average_rating: 0,
    total_reviews: 0,
    in_stock_products: 0,
    out_of_stock_products: 0
  };

  let totalRating = 0;
  let totalReviews = 0;
  let prices = [];

  products.forEach((product: any) => {
    if (product.variants) {
      stats.total_variants += product.variants.length;
      
      product.variants.forEach((variant: any) => {
        // Collect prices
        if (variant.prices && variant.prices.length > 0) {
          prices.push(...variant.prices.map((p: any) => p.amount));
        }

        // Check stock status
        if (variant.inventory_levels) {
          const totalStock = variant.inventory_levels.reduce(
            (sum: number, inv: any) => sum + (inv.on_hand - inv.allocated), 0
          );
          if (totalStock > 0) {
            stats.in_stock_products++;
          } else {
            stats.out_of_stock_products++;
          }
        }
      });
    }

    // Calculate review stats
    if (product.reviews) {
      product.reviews.forEach((review: any) => {
        totalRating += review.rating || 0;
        totalReviews++;
      });
    }
  });

  // Calculate price range
  if (prices.length > 0) {
    stats.price_range.min = Math.min(...prices);
    stats.price_range.max = Math.max(...prices);
  }

  // Calculate average rating
  if (totalReviews > 0) {
    stats.average_rating = Math.round((totalRating / totalReviews) * 10) / 10;
  }
  stats.total_reviews = totalReviews;

  return {
    ...stats,
    calculated_at: new Date().toISOString()
  };
}

export default factories.createCoreController('api::product-category.product-category' as any, ({ strapi }) => ({
  // Override default find method with enhanced population and filtering
  async find(ctx) {
    try {
      const { query } = ctx;
      
      // Enhanced default population
      if (!query.populate) {
        query.populate = {
          parent: {
            populate: {
              parent: true // Allow 2 levels up
            }
          },
          children: {
            filters: { is_active: true },
            sort: 'position:asc'
          },
          image: true,
          products: {
            filters: { status: 'active' },
            populate: {
              media: {
                sort: 'position:asc',
                limit: 1
              }
            },
            limit: 5 // Just a preview of products
          }
        };
      }

      // Default to active categories only
      if (!query.filters || (query.filters as any).is_active === undefined) {
        query.filters = {
          ...((query.filters as any) || {}),
          is_active: true
        };
      }

      // Default sorting by position
      if (!query.sort) {
        query.sort = 'position:asc';
      }

      const entities = await strapi.documents('api::product-category.product-category' as any).findMany(query);
      
      // Add computed fields
      const enrichedEntities = await enrichCategoriesWithMetrics(entities, strapi);
      
      return this.transformResponse(enrichedEntities);
    } catch (error) {
      ctx.throw(500, `Error fetching product categories: ${error.message}`);
    }
  },

  // Get category tree/hierarchy
  async getTree(ctx) {
    try {
      const { maxDepth = 3 } = ctx.query;

      const categories = await strapi.documents('api::product-category.product-category' as any).findMany({
        filters: {
          is_active: true
        },
        sort: 'position:asc',
        populate: {
          parent: true,
          children: {
            filters: { is_active: true },
            sort: 'position:asc'
          },
          image: true
        } as any
      });

      // Build tree structure
      const tree = buildCategoryTree(categories, parseInt(maxDepth as string));
      
      return this.transformResponse(tree);
    } catch (error) {
      ctx.throw(500, `Error fetching category tree: ${error.message}`);
    }
  },

  // Get category with products
  async getCategoryWithProducts(ctx) {
    try {
      const { id } = ctx.params;
      const { 
        page = 1, 
        pageSize = 20, 
        sortBy = 'position',
        includeSubcategories = false 
      } = ctx.query;

      const category = await strapi.documents('api::product-category.product-category' as any).findOne({
        documentId: id,
        populate: {
          parent: true,
          children: {
            filters: { is_active: true }
          },
          image: true
        } as any
      });

      if (!category) {
        return ctx.notFound('Category not found');
      }

      // Get category IDs to include in product search
      let categoryIds = [id];
      if (includeSubcategories && category.children) {
        categoryIds = categoryIds.concat(
          category.children.map((child: any) => child.documentId || child.id)
        );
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
        case 'newest':
          sort = { createdAt: 'desc' };
          break;
        case 'title':
          sort = { title: 'asc' };
          break;
        default:
          sort = { position: 'asc' };
      }

      // Get products in this category
      const products = await strapi.documents('api::product.product' as any).findMany({
        filters: {
          categories: { $in: categoryIds },
          status: 'active'
        },
        sort,
        pagination: {
          page: parseInt(page as string),
          pageSize: parseInt(pageSize as string)
        },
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
          },
          categories: true
        } as any
      });

      // Add computed fields to category
      const enrichedCategory = await enrichCategoryWithMetrics(category, strapi);

      const productsArray = Array.isArray(products) ? products : (products as any).data || [];
      const productsMeta = Array.isArray(products) ? null : (products as any).meta;
      
      return this.transformResponse({
        category: enrichedCategory,
        products: productsArray,
        pagination: productsMeta?.pagination || {
          page: parseInt(page as string),
          pageSize: parseInt(pageSize as string),
          total: productsArray.length
        }
      });
    } catch (error) {
      ctx.throw(500, `Error fetching category with products: ${error.message}`);
    }
  },

  // Get category statistics
  async getCategoryStats(ctx) {
    try {
      const { id } = ctx.params;
      const { includeSubcategories = false } = ctx.query;

      const category = await strapi.documents('api::product-category.product-category' as any).findOne({
        documentId: id,
        populate: {
          children: true
        } as any
      });

      if (!category) {
        return ctx.notFound('Category not found');
      }

      let categoryIds = [id];
      if (includeSubcategories && category.children) {
        categoryIds = categoryIds.concat(
          category.children.map((child: any) => child.documentId || child.id)
        );
      }

      const stats = await calculateCategoryStats(categoryIds, strapi);
      
      return this.transformResponse(stats);
    } catch (error) {
      ctx.throw(500, `Error fetching category statistics: ${error.message}`);
    }
  },

  // Update category positions
  async updatePositions(ctx) {
    try {
      const { positions } = ctx.request.body;

      if (!positions || !Array.isArray(positions)) {
        return ctx.badRequest('Positions array is required');
      }

      // Update each category's position
      const updatePromises = positions.map(({ id, position }) =>
        strapi.documents('api::product-category.product-category' as any).update({
          documentId: id,
          data: { position }
        })
      );

      await Promise.all(updatePromises);

      return this.transformResponse({
        success: true,
        updated: positions.length,
        message: 'Category positions updated successfully'
      });
    } catch (error) {
      ctx.throw(500, `Error updating category positions: ${error.message}`);
    }
  },


}));
