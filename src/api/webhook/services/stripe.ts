/**
 * Stripe webhook service
 */

export default {
  // Verify webhook signature
  async verifyWebhookSignature(payload, signature) {
    try {
      const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
      const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

      if (!webhookSecret) {
        throw new Error('Stripe webhook secret not configured');
      }

      const event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
      return event;
    } catch (error) {
      strapi.log.error('Webhook signature verification failed:', error);
      throw error;
    }
  },

  // Get webhook endpoint URL
  getWebhookUrl() {
    const baseUrl = process.env.STRAPI_URL || 'http://localhost:1337';
    return `${baseUrl}/api/webhooks/stripe`;
  }
};
