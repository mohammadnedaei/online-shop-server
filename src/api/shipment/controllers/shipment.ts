/**
 * shipment controller
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreController('api::shipment.shipment' as any, ({ strapi }) => ({
  // Create shipment for an order
  async createForOrder(ctx) {
    const { orderId } = ctx.params;
    const { items, shipping_method, ship_from_warehouse, weight, dimensions } = ctx.request.body;

    try {
      // Get the order
      const order = await strapi.entityService.findOne('api::order.order' as any, orderId, {
        populate: ['items']
      });

      if (!order) {
        return ctx.notFound('Order not found');
      }

      // Generate shipment number
      const shipmentNumber = await strapi.service('api::shipment.shipment').generateShipmentNumber();

      // Create shipment
      const shipment = await strapi.entityService.create('api::shipment.shipment' as any, {
        data: {
          shipment_number: shipmentNumber,
          order: orderId,
          ship_from_warehouse,
          shipping_method,
          items,
          weight,
          dimensions,
          status: 'pending'
        }
      });

      // Create order event
      await strapi.service('api::order.order').createOrderEvent(orderId, 'shipment_created', {
        shipment_id: (shipment as any).id,
        shipment_number: shipmentNumber
      });

      return ctx.created(shipment);
    } catch (error) {
      strapi.log.error('Error creating shipment:', error);
      return ctx.internalServerError('Failed to create shipment');
    }
  },

  // Mark shipment as delivered
  async markDelivered(ctx) {
    const { id } = ctx.params;
    const { tracking_number, delivered_at } = ctx.request.body;

    try {
      const shipment = await strapi.entityService.findOne('api::shipment.shipment' as any, id, {
        populate: ['order']
      });

      if (!shipment) {
        return ctx.notFound('Shipment not found');
      }

      const updateData: any = {
        status: 'delivered',
        delivered_at: delivered_at || new Date().toISOString()
      };

      if (tracking_number) {
        updateData.tracking_number = tracking_number;
      }

      const updatedShipment = await strapi.entityService.update('api::shipment.shipment' as any, id, {
        data: updateData
      });

      // Create order event
      if ((shipment as any).order) {
        await strapi.service('api::order.order').createOrderEvent((shipment as any).order.id, 'shipment_delivered', {
          shipment_id: id,
          tracking_number: tracking_number || (shipment as any).tracking_number
        });
      }

      return ctx.ok(updatedShipment);
    } catch (error) {
      strapi.log.error('Error marking shipment as delivered:', error);
      return ctx.internalServerError('Failed to update shipment');
    }
  },

  // Update tracking information
  async updateTracking(ctx) {
    const { id } = ctx.params;
    const { tracking_number, status, carrier } = ctx.request.body;

    try {
      const shipment = await strapi.entityService.findOne('api::shipment.shipment' as any, id, {
        populate: ['order']
      });

      if (!shipment) {
        return ctx.notFound('Shipment not found');
      }

      const updateData: any = {};
      if (tracking_number) updateData.tracking_number = tracking_number;
      if (status) updateData.status = status;
      if (carrier) updateData.carrier = carrier;

      const updatedShipment = await strapi.entityService.update('api::shipment.shipment' as any, id, {
        data: updateData
      });

      // Create order event
      if ((shipment as any).order) {
        await strapi.service('api::order.order').createOrderEvent((shipment as any).order.id, 'shipment_tracking_updated', {
          shipment_id: id,
          tracking_number: tracking_number || (shipment as any).tracking_number,
          status: status || (shipment as any).status
        });
      }

      return ctx.ok(updatedShipment);
    } catch (error) {
      strapi.log.error('Error updating shipment tracking:', error);
      return ctx.internalServerError('Failed to update shipment tracking');
    }
  }
}));
