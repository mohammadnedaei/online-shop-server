/**
 * order controller
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreController('api::order.order', ({ strapi }) => ({
  // Create order from cart
  async create(ctx) {
    const { cart_id, buyer_id, billing_address, shipping_address, shipping_method } = ctx.request.body;

    try {
      // Get cart with items
      const cart = await strapi.entityService.findOne('api::cart.cart', cart_id, {
        populate: ['items', 'items.product', 'items.variant']
      });

      if (!cart) {
        return ctx.notFound('Cart not found');
      }

      if (cart.status !== 'active') {
        return ctx.badRequest('Cart is not active');
      }

      if (!(cart as any).items || (cart as any).items.length === 0) {
        return ctx.badRequest('Cart is empty');
      }

      // Generate order number
      const orderNumber = await strapi.service('api::order.order').generateOrderNumber();

      // Create order with immutable snapshots
      const order = await strapi.entityService.create('api::order.order', {
        data: {
          order_number: orderNumber,
          buyer_id: buyer_id || null,
          cart: cart_id,
          status: 'pending',
          currency: cart.currency,
          totals: cart.totals,
          billing_address: billing_address || null,
          shipping_address: shipping_address || null,
          shipping_method: shipping_method || null,
          placed_at: new Date().toISOString(),
          metadata: {
            channel: 'web',
            source: 'checkout',
            cart_id: cart_id
          }
        }
      });

      // Create order items with snapshots
      const orderItems = [];
      for (const cartItem of (cart as any).items) {
        const orderItem = await strapi.entityService.create('api::order-item.order-item' as any, {
          data: {
            order: order.id,
            product: cartItem.product?.id || null,
            variant: cartItem.variant?.id || null,
            sku: cartItem.sku,
            name: cartItem.product?.attributes?.name || cartItem.product?.title || 'Unknown Product',
            quantity: cartItem.quantity,
            unit_price: cartItem.price,
            currency: cartItem.currency,
            totals: {
              subtotal: cartItem.price * cartItem.quantity,
              tax: 0, // TODO: Calculate tax
              discount: 0, // TODO: Calculate discount
              total: cartItem.price * cartItem.quantity
            } as any,
            attributes: cartItem.attributes || {}
          }
        });
        orderItems.push(orderItem);
      }

      // Create order event
      await strapi.service('api::order.order').createOrderEvent(order.id, 'created', {
        cart_id: cart_id,
        buyer_id: buyer_id,
        items_count: orderItems.length,
        total_amount: (cart.totals as any)?.total || 0
      });

      // Mark cart as checked out
      await strapi.entityService.update('api::cart.cart', cart_id, {
        data: {
          status: 'checked_out'
        }
      });

      // Get order with populated data
      const populatedOrder = await strapi.entityService.findOne('api::order.order', order.id, {
        populate: ['items', 'items.product', 'items.variant', 'events']
      });

      return ctx.send({
        data: populatedOrder,
        meta: { message: 'Order created successfully' }
      });
    } catch (error) {
      return ctx.badRequest('Failed to create order', { error: error.message });
    }
  },

  // Get order by ID
  async findOne(ctx) {
    const { id } = ctx.params;

    try {
      const order = await strapi.entityService.findOne('api::order.order', id, {
        populate: ['items', 'items.product', 'items.variant', 'events']
      });

      if (!order) {
        return ctx.notFound('Order not found');
      }

      return ctx.send({ data: order });
    } catch (error) {
      return ctx.badRequest('Failed to retrieve order', { error: error.message });
    }
  },

  // Get orders by buyer ID
  async find(ctx) {
    const { buyer_id } = ctx.query;

    try {
      const filters: any = {};
      if (buyer_id) {
        filters.buyer_id = buyer_id;
      }

      const orders = await strapi.entityService.findMany('api::order.order', {
        filters,
        populate: ['items', 'items.product', 'items.variant'],
        sort: { placed_at: 'desc' }
      });

      return ctx.send({ data: orders });
    } catch (error) {
      return ctx.badRequest('Failed to retrieve orders', { error: error.message });
    }
  },

  // Cancel order
  async cancel(ctx) {
    const { id } = ctx.params;
    const { reason } = ctx.request.body;

    try {
      const order = await strapi.entityService.findOne('api::order.order', id);

      if (!order) {
        return ctx.notFound('Order not found');
      }

      if (['cancelled', 'completed', 'shipped'].includes(order.status)) {
        return ctx.badRequest(`Cannot cancel order with status: ${order.status}`);
      }

      // Update order status
      await strapi.entityService.update('api::order.order', id, {
        data: {
          status: 'cancelled',
          cancelled_at: new Date().toISOString()
        }
      });

      // Create order event
      await strapi.service('api::order.order').createOrderEvent(id, 'cancelled', {
        reason: reason || 'No reason provided',
        cancelled_at: new Date().toISOString()
      });

      // Release inventory reservations if cart exists
      if ((order as any).cart) {
        await strapi.service('api::cart.cart').releaseReservations((order as any).cart);
      }

      return ctx.send({
        data: { id, status: 'cancelled' },
        meta: { message: 'Order cancelled successfully' }
      });
    } catch (error) {
      return ctx.badRequest('Failed to cancel order', { error: error.message });
    }
  },

  // Fulfill order (create shipments)
  async fulfill(ctx) {
    const { id } = ctx.params;
    const { tracking_number, carrier, notes } = ctx.request.body;

    try {
      const order = await strapi.entityService.findOne('api::order.order', id);

      if (!order) {
        return ctx.notFound('Order not found');
      }

      if (order.status !== 'paid' && order.status !== 'processing') {
        return ctx.badRequest(`Cannot fulfill order with status: ${order.status}`);
      }

      // Update order status
      await strapi.entityService.update('api::order.order', id, {
        data: {
          status: 'shipped',
          fulfilled_at: new Date().toISOString()
        }
      });

      // Create order event
      await strapi.service('api::order.order').createOrderEvent(id, 'shipped', {
        tracking_number: tracking_number || null,
        carrier: carrier || null,
        notes: notes || null,
        shipped_at: new Date().toISOString()
      });

      return ctx.send({
        data: { id, status: 'shipped', tracking_number, carrier },
        meta: { message: 'Order fulfilled successfully' }
      });
    } catch (error) {
      return ctx.badRequest('Failed to fulfill order', { error: error.message });
    }
  },

  // Mark order as paid
  async markPaid(ctx) {
    const { id } = ctx.params;
    const { payment_method, transaction_id } = ctx.request.body;

    try {
      const order = await strapi.entityService.findOne('api::order.order', id);

      if (!order) {
        return ctx.notFound('Order not found');
      }

      if (order.status !== 'pending') {
        return ctx.badRequest(`Cannot mark order as paid with status: ${order.status}`);
      }

      // Update order status
      await strapi.entityService.update('api::order.order', id, {
        data: {
          status: 'paid',
          paid_at: new Date().toISOString()
        }
      });

      // Create order event
      await strapi.service('api::order.order').createOrderEvent(id, 'paid', {
        payment_method: payment_method || null,
        transaction_id: transaction_id || null,
        paid_at: new Date().toISOString()
      });

      return ctx.send({
        data: { id, status: 'paid' },
        meta: { message: 'Order marked as paid successfully' }
      });
    } catch (error) {
      return ctx.badRequest('Failed to mark order as paid', { error: error.message });
    }
  },

  // Generate invoice
  async generateInvoice(ctx) {
    const { id } = ctx.params;

    try {
      const order = await strapi.entityService.findOne('api::order.order', id, {
        populate: ['items', 'items.product', 'items.variant']
      });

      if (!order) {
        return ctx.notFound('Order not found');
      }

      // Generate invoice data
      const invoice = await strapi.service('api::order.order').generateInvoiceData(order);

      return ctx.send({
        data: invoice,
        meta: { message: 'Invoice generated successfully' }
      });
    } catch (error) {
      return ctx.badRequest('Failed to generate invoice', { error: error.message });
    }
  }
}));
