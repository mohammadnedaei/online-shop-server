/**
 * shipping routes
 */

export default {
  routes: [
    {
      method: 'GET',
      path: '/shipping/rates',
      handler: 'shipping.calculateRates',
      config: {
        policies: [],
        middlewares: []
      }
    },
    {
      method: 'GET',
      path: '/shipping/methods',
      handler: 'shipping.getMethods',
      config: {
        policies: [],
        middlewares: []
      }
    }
  ]
};
