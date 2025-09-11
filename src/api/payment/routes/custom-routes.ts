/**
 * Custom payment routes
 */

export default {
  routes: [
    {
      method: 'POST',
      path: '/payments',
      handler: 'payment.create',
      config: {
        policies: [],
        middlewares: []
      }
    },
    {
      method: 'GET',
      path: '/payments',
      handler: 'payment.find',
      config: {
        policies: [],
        middlewares: []
      }
    },
    {
      method: 'GET',
      path: '/payments/:id',
      handler: 'payment.findOne',
      config: {
        policies: [],
        middlewares: []
      }
    },
    {
      method: 'POST',
      path: '/payments/:id/capture',
      handler: 'payment.capture',
      config: {
        policies: [],
        middlewares: []
      }
    },
    {
      method: 'POST',
      path: '/payments/:id/refund',
      handler: 'payment.refund',
      config: {
        policies: [],
        middlewares: []
      }
    },
    {
      method: 'GET',
      path: '/buyers/:buyer_id/payment-methods',
      handler: 'payment.getPaymentMethods',
      config: {
        policies: [],
        middlewares: []
      }
    },
    {
      method: 'POST',
      path: '/buyers/:buyer_id/payment-methods',
      handler: 'payment.attachPaymentMethod',
      config: {
        policies: [],
        middlewares: []
      }
    },
    {
      method: 'DELETE',
      path: '/payment-methods/:id',
      handler: 'payment.detachPaymentMethod',
      config: {
        policies: [],
        middlewares: []
      }
    }
  ]
};
