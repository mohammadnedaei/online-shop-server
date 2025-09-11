/**
 * Stripe webhook routes
 */

export default {
  routes: [
    {
      method: 'POST',
      path: '/webhooks/stripe',
      handler: 'stripe.handleWebhook',
      config: {
        policies: [],
        middlewares: []
      }
    }
  ]
};
