/**
 * shipment service
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreService('api::shipment.shipment' as any, ({ strapi }) => ({
  // Generate unique shipment number
  async generateShipmentNumber() {
    const prefix = 'SH';
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `${prefix}${timestamp}${random}`;
  },

  // Get shipments by order
  async getByOrder(orderId) {
    return await strapi.entityService.findMany('api::shipment.shipment' as any, {
      filters: { order: orderId },
      populate: ['order', 'shipping_method_ref']
    });
  },

  // Get shipment statistics
  async getStats() {
    const shipments = await strapi.entityService.findMany('api::shipment.shipment' as any);
    
    const stats = {
      total: (shipments as any).length,
      pending: 0,
      in_transit: 0,
      delivered: 0,
      returned: 0
    };

    (shipments as any).forEach((shipment: any) => {
      stats[shipment.status] = (stats[shipment.status] || 0) + 1;
    });

    return stats;
  }
}));
