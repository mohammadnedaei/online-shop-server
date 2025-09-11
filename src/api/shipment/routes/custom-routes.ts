/**
 * Custom shipment routes
 */

export default {
  routes: [
    {
      method: 'POST',
      path: '/orders/:orderId/shipments',
      handler: 'shipment.createForOrder',
      config: {
        policies: [],
        middlewares: []
      }
    },
    {
      method: 'POST',
      path: '/shipments/:id/mark-delivered',
      handler: 'shipment.markDelivered',
      config: {
        policies: [],
        middlewares: []
      }
    },
    {
      method: 'PUT',
      path: '/shipments/:id/tracking',
      handler: 'shipment.updateTracking',
      config: {
        policies: [],
        middlewares: []
      }
    }
  ]
};
