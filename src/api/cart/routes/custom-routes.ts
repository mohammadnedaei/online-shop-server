/**
 * Custom cart routes
 */

export default {
  routes: [
    {
      method: 'POST',
      path: '/carts',
      handler: 'cart.create',
      config: {
        policies: [],
        middlewares: []
      }
    },
    {
      method: 'GET',
      path: '/carts/:id',
      handler: 'cart.findOne',
      config: {
        policies: [],
        middlewares: []
      }
    },
    {
      method: 'PUT',
      path: '/carts/:id/items',
      handler: 'cart.addItem',
      config: {
        policies: [],
        middlewares: []
      }
    },
    {
      method: 'DELETE',
      path: '/carts/:id/items/:itemId',
      handler: 'cart.removeItem',
      config: {
        policies: [],
        middlewares: []
      }
    },
    {
      method: 'POST',
      path: '/carts/:id/apply-coupon',
      handler: 'cart.applyCoupon',
      config: {
        policies: [],
        middlewares: []
      }
    },
    {
      method: 'POST',
      path: '/carts/:id/checkout',
      handler: 'cart.checkout',
      config: {
        policies: [],
        middlewares: []
      }
    }
  ]
};
