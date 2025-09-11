/**
 * Carrier webhook routes
 */

export default {
  routes: [
    {
      method: 'POST',
      path: '/webhooks/carriers/:carrier',
      handler: 'carriers.handleTrackingUpdate',
      config: {
        policies: [],
        middlewares: []
      }
    }
  ]
};
