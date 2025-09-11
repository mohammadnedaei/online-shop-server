/**
 * order service
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreService('api::order.order', ({ strapi }) => ({
  // Generate unique order number
  async generateOrderNumber() {
    try {
      const prefix = 'ORD';
      const timestamp = Date.now().toString().slice(-8);
      const random = Math.random().toString(36).substr(2, 4).toUpperCase();
      return `${prefix}-${timestamp}-${random}`;
    } catch (error) {
      strapi.log.error('Error generating order number:', error);
      throw error;
    }
  },

  // Create order event
  async createOrderEvent(orderId, eventType, eventData = {}, userId = null, notes = null) {
    try {
      const event = await strapi.entityService.create('api::order-event.order-event' as any, {
        data: {
          order: orderId,
          event_type: eventType,
          event_data: eventData as any,
          user_id: userId,
          notes: notes
        }
      });

      // Emit order event
      strapi.eventHub.emit(`order.${eventType}`, { orderId, eventData, event });

      return event;
    } catch (error) {
      strapi.log.error('Error creating order event:', error);
      throw error;
    }
  },

  // Generate invoice data
  async generateInvoiceData(order) {
    try {
      const invoice = {
        invoice_number: `INV-${order.order_number}`,
        order_number: order.order_number,
        order_date: order.placed_at,
        status: order.status,
        currency: order.currency,
        buyer: {
          id: order.buyer_id,
          billing_address: order.billing_address
        },
        shipping: {
          address: order.shipping_address,
          method: order.shipping_method
        },
        items: (order as any).items?.map(item => ({
          name: item.name,
          sku: item.sku,
          quantity: item.quantity,
          unit_price: item.unit_price,
          total: item.totals?.total || (item.unit_price * item.quantity),
          attributes: item.attributes
        })) || [],
        totals: order.totals,
        metadata: order.metadata,
        generated_at: new Date().toISOString()
      };

      return invoice;
    } catch (error) {
      strapi.log.error('Error generating invoice data:', error);
      throw error;
    }
  },

  // Get order statistics
  async getOrderStatistics(filters = {}) {
    try {
      const orders = await strapi.entityService.findMany('api::order.order', {
        filters,
        populate: ['items']
      });

      const stats = {
        total_orders: (orders as any).length,
        total_revenue: 0,
        average_order_value: 0,
        status_breakdown: {},
        currency_breakdown: {},
        monthly_trends: {}
      };

      for (const order of (orders as any)) {
        // Calculate revenue
        const orderTotal = order.totals?.total || 0;
        stats.total_revenue += orderTotal;

        // Status breakdown
        stats.status_breakdown[order.status] = (stats.status_breakdown[order.status] || 0) + 1;

        // Currency breakdown
        stats.currency_breakdown[order.currency] = (stats.currency_breakdown[order.currency] || 0) + 1;

        // Monthly trends
        const month = new Date(order.placed_at).toISOString().substr(0, 7);
        stats.monthly_trends[month] = (stats.monthly_trends[month] || 0) + 1;
      }

      // Calculate average order value
      if (stats.total_orders > 0) {
        stats.average_order_value = stats.total_revenue / stats.total_orders;
      }

      return stats;
    } catch (error) {
      strapi.log.error('Error getting order statistics:', error);
      throw error;
    }
  },

  // Update order status
  async updateOrderStatus(orderId, newStatus, eventData = {}, userId = null) {
    try {
      const order = await strapi.entityService.findOne('api::order.order', orderId);

      if (!order) {
        throw new Error('Order not found');
      }

      const validTransitions = {
        'pending': ['paid', 'cancelled'],
        'paid': ['processing', 'cancelled'],
        'processing': ['shipped', 'cancelled'],
        'shipped': ['completed', 'cancelled'],
        'completed': ['refunded'],
        'cancelled': [],
        'refunded': []
      };

      if (!validTransitions[order.status]?.includes(newStatus)) {
        throw new Error(`Invalid status transition from ${order.status} to ${newStatus}`);
      }

      // Update order
      const updateData: any = { status: newStatus };
      
      // Add timestamp based on status
      switch (newStatus) {
        case 'paid':
          updateData.paid_at = new Date().toISOString();
          break;
        case 'shipped':
          updateData.fulfilled_at = new Date().toISOString();
          break;
        case 'cancelled':
          updateData.cancelled_at = new Date().toISOString();
          break;
      }

      await strapi.entityService.update('api::order.order', orderId, {
        data: updateData
      });

      // Create event
      await this.createOrderEvent(orderId, newStatus, eventData, userId);

      return { orderId, status: newStatus };
    } catch (error) {
      strapi.log.error('Error updating order status:', error);
      throw error;
    }
  },

  // Get orders by date range
  async getOrdersByDateRange(startDate, endDate, filters = {}) {
    try {
      const dateFilters = {
        placed_at: {
          $gte: startDate,
          $lte: endDate
        },
        ...filters
      };

      const orders = await strapi.entityService.findMany('api::order.order', {
        filters: dateFilters,
        populate: ['items', 'items.product', 'items.variant'],
        sort: { placed_at: 'desc' }
      });

      return orders;
    } catch (error) {
      strapi.log.error('Error getting orders by date range:', error);
      throw error;
    }
  },

  // Get order history
  async getOrderHistory(orderId) {
    try {
      const events = await strapi.entityService.findMany('api::order-event.order-event' as any, {
        filters: {
          order: orderId
        },
        sort: { createdAt: 'asc' }
      });

      return events;
    } catch (error) {
      strapi.log.error('Error getting order history:', error);
      throw error;
    }
  },

  // Process refund
  async processRefund(orderId, refundData) {
    try {
      const order = await strapi.entityService.findOne('api::order.order', orderId);

      if (!order) {
        throw new Error('Order not found');
      }

      if (!['completed', 'shipped'].includes(order.status)) {
        throw new Error(`Cannot refund order with status: ${order.status}`);
      }

      // Update order status
      await this.updateOrderStatus(orderId, 'refunded', {
        refund_amount: refundData.amount,
        refund_reason: refundData.reason,
        refund_method: refundData.method,
        refunded_at: new Date().toISOString()
      });

      return { orderId, status: 'refunded', refundData };
    } catch (error) {
      strapi.log.error('Error processing refund:', error);
      throw error;
    }
  }
}));
