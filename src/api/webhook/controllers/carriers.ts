/**
 * Carrier webhook controller
 */

export default {
  // Handle carrier tracking updates
  async handleTrackingUpdate(ctx) {
    const { carrier } = ctx.params;
    const payload = ctx.request.body;

    try {
      const { strapi } = ctx;
      
      // Verify webhook signature based on carrier
      const isValid = await strapi.service('api::webhook.carriers').verifyWebhookSignature(carrier, payload, ctx.request.headers);
      
      if (!isValid) {
        return ctx.badRequest('Invalid webhook signature');
      }

      // Process tracking update
      const result = await strapi.service('api::webhook.carriers').processTrackingUpdate(carrier, payload);

      return ctx.ok(result);
    } catch (error) {
      strapi.log.error('Error processing carrier webhook:', error);
      return ctx.internalServerError('Failed to process webhook');
    }
  }
};
