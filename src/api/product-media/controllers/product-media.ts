/**
 * product-media controller
 */

import { factories } from '@strapi/strapi';

// Helper function to enrich media with metadata
function enrichMediaWithMetadata(mediaItem) {
  if (!mediaItem.media) {
    return mediaItem;
  }

  const media = mediaItem.media;
  return {
    ...mediaItem,
    metadata: {
      file_size: media.size,
      mime_type: media.mime,
      dimensions: media.width && media.height ? { width: media.width, height: media.height } : null,
      file_name: media.name,
      formats: media.formats || null
    }
  };
}

// Helper function to organize media by type
function organizeMediaByType(media) {
  const organized = {
    images: [],
    videos: [],
    primary_image: null,
    total_count: media.length
  };

  media.forEach(item => {
    const enrichedItem = enrichMediaWithMetadata(item);
    
    if (item.is_primary) {
      organized.primary_image = enrichedItem;
    }

    if (item.media && item.media.mime) {
      if (item.media.mime.startsWith('image/')) {
        organized.images.push(enrichedItem);
      } else if (item.media.mime.startsWith('video/')) {
        organized.videos.push(enrichedItem);
      }
    }
  });

  return organized;
}

// Helper function to update primary media status
async function updatePrimaryMediaStatus(productId, variantId, newPrimaryId, strapi) {
  // First, unset all primary flags for this product/variant combination
  const filters: any = { product: productId };
  if (variantId) {
    filters.variant = variantId;
  } else {
    filters.variant = { $null: true };
  }

  const existingMedia = await strapi.documents('api::product-media.product-media' as any).findMany({
    filters
  });

  // Update all to non-primary
  await Promise.all(
    existingMedia.map(item =>
      strapi.documents('api::product-media.product-media' as any).update({
        documentId: item.documentId || item.id,
        data: { is_primary: false as any }
      })
    )
  );

  // Set the new primary
  await strapi.documents('api::product-media.product-media' as any).update({
    documentId: newPrimaryId,
    data: { is_primary: true as any }
  });
}

// Helper function to calculate media analytics
function calculateMediaAnalytics(media) {
  const analytics = {
    total_media: media.length,
    by_type: {
      images: 0,
      videos: 0,
      other: 0
    },
    by_variant: {},
    total_file_size: 0,
    average_file_size: 0,
    has_primary: false
  };

  media.forEach(item => {
    // Count by type
    if (item.media && item.media.mime) {
      if (item.media.mime.startsWith('image/')) {
        analytics.by_type.images++;
      } else if (item.media.mime.startsWith('video/')) {
        analytics.by_type.videos++;
      } else {
        analytics.by_type.other++;
      }
    }

    // Count by variant
    const variantKey = item.variant ? `variant_${item.variant.documentId || item.variant.id}` : 'product_level';
    analytics.by_variant[variantKey] = (analytics.by_variant[variantKey] || 0) + 1;

    // File size calculations
    if (item.media && item.media.size) {
      analytics.total_file_size += item.media.size;
    }

    // Check for primary
    if (item.is_primary) {
      analytics.has_primary = true;
    }
  });

  analytics.average_file_size = analytics.total_media > 0 
    ? analytics.total_file_size / analytics.total_media 
    : 0;

  return analytics;
}

export default factories.createCoreController('api::product-media.product-media' as any, ({ strapi }) => ({
  // Override default find method with enhanced filtering and sorting
  async find(ctx) {
    try {
      const { query } = ctx;
      
      // Enhanced default population
      if (!query.populate) {
        query.populate = {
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
          media: true
        };
      }

      // Default sorting by position
      if (!query.sort) {
        query.sort = 'position:asc';
      }

      const entities = await strapi.documents('api::product-media.product-media' as any).findMany(query);
      
      // Enrich with computed fields
      const enrichedEntities = entities.map(entity => enrichMediaWithMetadata(entity));
      
      return this.transformResponse(enrichedEntities);
    } catch (error) {
      ctx.throw(500, `Error fetching product media: ${error.message}`);
    }
  },

  // Get media for a specific product
  async getProductMedia(ctx) {
    try {
      const { productId } = ctx.params;
      const { variant, includeVariants = false } = ctx.query;

      let filters: any = {
        product: productId
      };

      // Filter by specific variant if provided
      if (variant) {
        filters.variant = variant;
      } else if (!includeVariants) {
        // Only product-level media (no variant-specific media)
        filters.variant = { $null: true };
      }

      const media = await strapi.documents('api::product-media.product-media' as any).findMany({
        filters,
        sort: 'position:asc',
        populate: {
          variant: true,
          media: true
        } as any
      });

      // Group media by type and add metadata
      const organizedMedia = organizeMediaByType(media);
      
      return this.transformResponse(organizedMedia);
    } catch (error) {
      ctx.throw(500, `Error fetching product media: ${error.message}`);
    }
  },

  // Get media for a specific variant
  async getVariantMedia(ctx) {
    try {
      const { variantId } = ctx.params;

      const media = await strapi.documents('api::product-media.product-media' as any).findMany({
        filters: {
          variant: variantId
        },
        sort: 'position:asc',
        populate: {
          product: true,
          variant: true,
          media: true
        } as any
      });

      // Enrich with computed fields
      const enrichedMedia = media.map(item => enrichMediaWithMetadata(item));
      
      return this.transformResponse(enrichedMedia);
    } catch (error) {
      ctx.throw(500, `Error fetching variant media: ${error.message}`);
    }
  },

  // Upload and associate media with product/variant
  async uploadMedia(ctx) {
    try {
      const { productId, variantId, alt_text, position, is_primary = false } = ctx.request.body;
      
      if (!productId) {
        return ctx.badRequest('Product ID is required');
      }

      // Handle file upload
      const files = ctx.request.files;
      if (!files || !files.media) {
        return ctx.badRequest('Media file is required');
      }

      // Create media entry
      const mediaData: any = {
        product: productId,
        alt_text: alt_text || '',
        position: position ? parseInt(position) : 0,
        is_primary: is_primary === 'true' || is_primary === true,
        media: files.media
      };

      if (variantId) {
        mediaData.variant = variantId;
      }

      const mediaEntry = await strapi.documents('api::product-media.product-media' as any).create({
        data: mediaData
      });

      // If this is set as primary, unset other primary media
      if (mediaData.is_primary) {
        await updatePrimaryMediaStatus(productId, variantId, mediaEntry.documentId || mediaEntry.id, strapi);
      }

      return this.transformResponse(mediaEntry);
    } catch (error) {
      ctx.throw(500, `Error uploading media: ${error.message}`);
    }
  },

  // Update media position/order
  async updatePositions(ctx) {
    try {
      const { positions } = ctx.request.body;

      if (!positions || !Array.isArray(positions)) {
        return ctx.badRequest('Positions array is required');
      }

      // Update each media item's position
      const updatePromises = positions.map(({ id, position }) =>
        strapi.documents('api::product-media.product-media' as any).update({
          documentId: id,
          data: { position }
        })
      );

      await Promise.all(updatePromises);

      return this.transformResponse({ 
        success: true, 
        updated: positions.length,
        message: 'Media positions updated successfully'
      });
    } catch (error) {
      ctx.throw(500, `Error updating media positions: ${error.message}`);
    }
  },

  // Set primary media
  async setPrimary(ctx) {
    try {
      const { id } = ctx.params;

      const mediaItem = await strapi.documents('api::product-media.product-media' as any).findOne({
        documentId: id,
        populate: {
          product: true,
          variant: true
        } as any
      });

      if (!mediaItem) {
        return ctx.notFound('Media item not found');
      }

      // Update primary status
      await updatePrimaryMediaStatus(
        mediaItem.product.documentId || mediaItem.product.id,
        mediaItem.variant ? mediaItem.variant.documentId || mediaItem.variant.id : null,
        id,
        strapi
      );

      return this.transformResponse({
        success: true,
        message: 'Primary media updated successfully'
      });
    } catch (error) {
      ctx.throw(500, `Error setting primary media: ${error.message}`);
    }
  },

  // Get media analytics/statistics
  async getMediaAnalytics(ctx) {
    try {
      const { productId } = ctx.params;

      const allMedia = await strapi.documents('api::product-media.product-media' as any).findMany({
        filters: {
          product: productId
        },
        populate: {
          variant: true,
          media: true
        } as any
      });

      const analytics = calculateMediaAnalytics(allMedia);
      
      return this.transformResponse(analytics);
    } catch (error) {
      ctx.throw(500, `Error fetching media analytics: ${error.message}`);
    }
  },

}));
