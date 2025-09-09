/**
 * Product populate defaults middleware
 */

export default (config, { strapi }) => {
  return async (ctx, next) => {
    // Default population for product endpoints
    if (!ctx.query.populate) {
      ctx.query.populate = {
        variants: {
          populate: {
            prices: true,
            inventory_levels: true
          }
        },
        media: true,
        categories: true,
        reviews: {
          filters: {
            status: 'approved'
          },
          sort: 'createdAt:desc'
        }
      };
    }
    
    await next();
  };
};
