/**
 * payment controller
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreController('api::payment.payment' as any as any, ({ strapi }) => ({
  // Create payment for order
  async create(ctx) {
    const { order_id, amount, currency, payment_method_id, save_payment_method, capture_method, idempotency_key } = ctx.request.body;

    try {
      // Get order
      const order = await strapi.entityService.findOne('api::order.order', order_id);
      if (!order) {
        return ctx.notFound('Order not found');
      }

      // Check if payment already exists
      const existingPayment = await strapi.entityService.findMany('api::payment.payment' as any as any, {
        filters: {
          order: order_id,
          idempotency_key: idempotency_key || null
        }
      });

      if (existingPayment && Array.isArray(existingPayment) && existingPayment.length > 0) {
        return ctx.send({
          data: existingPayment[0],
          meta: { message: 'Payment already exists' }
        });
      }

      // Get or create Stripe customer
      const stripeCustomer = await strapi.service('api::payment.payment').getOrCreateStripeCustomer((order as any).buyer_id);

      // Create Stripe PaymentIntent
      const paymentIntent = await strapi.service('api::payment.payment').createStripePaymentIntent({
        amount: Math.round(amount * 100), // Convert to cents
        currency: currency.toLowerCase(),
        customer: (stripeCustomer as any)?.stripe_customer_id,
        payment_method: payment_method_id,
        capture_method: capture_method || 'automatic',
        metadata: {
          order_id: order_id,
          buyer_id: (order as any).buyer_id || 'guest'
        }
      });

      // Create payment record
      const payment = await strapi.entityService.create('api::payment.payment' as any, {
        data: {
          order: order_id,
          amount: amount,
          currency: currency.toUpperCase(),
          status: paymentIntent.status,
          payment_provider: 'stripe',
          stripe_payment_intent_id: paymentIntent.id,
          stripe_customer_id: (stripeCustomer as any)?.stripe_customer_id,
          provider_payment_method_id: payment_method_id,
          provider_response: paymentIntent,
          idempotency_key: idempotency_key || null,
          metadata: {
            capture_method: capture_method || 'automatic',
            save_payment_method: save_payment_method || false
          } as any
        }
      });

      // Update order payment status
      await strapi.entityService.update('api::order.order', order_id, {
        data: {
          payment_status: 'pending',
          payment_reference: payment.id
        } as any
      });

      // Emit payment created event
      strapi.eventHub.emit('payment.created', {
        payment_id: payment.id,
        order_id: order_id,
        stripe_payment_intent_id: paymentIntent.id,
        amount: amount,
        currency: currency,
        status: paymentIntent.status
      });

      return ctx.send({
        data: {
          ...payment,
          client_secret: paymentIntent.client_secret,
          requires_action: paymentIntent.status === 'requires_action',
          next_action: paymentIntent.next_action
        },
        meta: { message: 'Payment created successfully' }
      });
    } catch (error) {
      return ctx.badRequest('Failed to create payment', { error: error.message });
    }
  },

  // Capture payment
  async capture(ctx) {
    const { id } = ctx.params;

    try {
      const payment = await strapi.entityService.findOne('api::payment.payment' as any, id);
      if (!payment) {
        return ctx.notFound('Payment not found');
      }

      if ((payment as any).status !== 'requires_capture') {
        return ctx.badRequest(`Payment cannot be captured. Current status: ${(payment as any).status}`);
      }

      // Capture payment in Stripe
      const capturedPayment = await strapi.service('api::payment.payment').captureStripePayment((payment as any).stripe_payment_intent_id);

      // Update payment record
      const updatedPayment = await strapi.entityService.update('api::payment.payment' as any, id, {
        data: {
          status: capturedPayment.status,
          captured_at: new Date().toISOString(),
          provider_response: capturedPayment
        }
      });

      // Update order payment status
      await strapi.entityService.update('api::order.order', (payment as any).order, {
        data: {
          payment_status: 'paid'
        } as any
      });

      // Create ledger entry
      await strapi.service('api::payment.payment').createLedgerEntry((payment as any).id, 'capture', (payment as any).amount, (payment as any).currency, {
        stripe_payment_intent_id: (payment as any).stripe_payment_intent_id,
        stripe_charge_id: capturedPayment.charges?.data?.[0]?.id
      });

      // Emit payment captured event
      strapi.eventHub.emit('payment.captured', {
        payment_id: (payment as any).id,
        stripe_payment_intent_id: (payment as any).stripe_payment_intent_id,
        amount: (payment as any).amount,
        fees: capturedPayment.charges?.data?.[0]?.balance_transaction
      });

      return ctx.send({
        data: updatedPayment,
        meta: { message: 'Payment captured successfully' }
      });
    } catch (error) {
      return ctx.badRequest('Failed to capture payment', { error: error.message });
    }
  },

  // Refund payment
  async refund(ctx) {
    const { id } = ctx.params;
    const { amount, reason } = ctx.request.body;

    try {
      const payment = await strapi.entityService.findOne('api::payment.payment' as any, id);
      if (!payment) {
        return ctx.notFound('Payment not found');
      }

      if ((payment as any).status !== 'succeeded') {
        return ctx.badRequest(`Payment cannot be refunded. Current status: ${(payment as any).status}`);
      }

      const refundAmount = amount || (payment as any).amount;

      // Create refund in Stripe
      const stripeRefund = await strapi.service('api::payment.payment').createStripeRefund({
        payment_intent: (payment as any).stripe_payment_intent_id,
        amount: Math.round(refundAmount * 100), // Convert to cents
        reason: reason || 'requested_by_customer'
      });

      // Create refund record
      const refund = await strapi.entityService.create('api::stripe-refund.stripe-refund' as any, {
        data: {
          payment: (payment as any).id,
          stripe_refund_id: stripeRefund.id,
          amount: refundAmount,
          currency: (payment as any).currency,
          status: stripeRefund.status,
          provider_response: stripeRefund
        }
      });

      // Update payment refund total
      const newRefundTotal = ((payment as any).refund_total || 0) + refundAmount;
      const updatedPayment = await strapi.entityService.update('api::payment.payment' as any, id, {
        data: {
          refund_total: newRefundTotal,
          status: newRefundTotal >= (payment as any).amount ? 'refunded' : 'partially_refunded'
        }
      });

      // Update order payment status
      const orderPaymentStatus = newRefundTotal >= (payment as any).amount ? 'refunded' : 'partially_refunded';
      await strapi.entityService.update('api::order.order', (payment as any).order, {
        data: {
          payment_status: orderPaymentStatus
        } as any
      });

      // Create ledger entry
      await strapi.service('api::payment.payment').createLedgerEntry((payment as any).id, 'refund', refundAmount, (payment as any).currency, {
        stripe_refund_id: stripeRefund.id,
        reason: reason
      });

      // Emit payment refunded event
      strapi.eventHub.emit('payment.refunded', {
        payment_id: (payment as any).id,
        stripe_refund_id: stripeRefund.id,
        amount: refundAmount
      });

      return ctx.send({
        data: {
          payment: updatedPayment,
          refund: refund
        },
        meta: { message: 'Refund created successfully' }
      });
    } catch (error) {
      return ctx.badRequest('Failed to create refund', { error: error.message });
    }
  },

  // Get payment methods for customer
  async getPaymentMethods(ctx) {
    const { buyer_id } = ctx.params;

    try {
      const stripeCustomer = await strapi.entityService.findMany('api::stripe-customer.stripe-customer' as any, {
        filters: { buyer_id: buyer_id }
      });

      if (!stripeCustomer || !Array.isArray(stripeCustomer) || stripeCustomer.length === 0) {
        return ctx.send({ data: [] });
      }

      const paymentMethods = await strapi.entityService.findMany('api::payment-method.payment-method' as any, {
        filters: { buyer_id: buyer_id },
        sort: { is_default: 'desc', createdAt: 'desc' }
      });

      return ctx.send({ data: paymentMethods });
    } catch (error) {
      return ctx.badRequest('Failed to get payment methods', { error: error.message });
    }
  },

  // Attach payment method to customer
  async attachPaymentMethod(ctx) {
    const { buyer_id } = ctx.params;
    const { payment_method_id, set_as_default } = ctx.request.body;

    try {
      // Get or create Stripe customer
      const stripeCustomer = await strapi.service('api::payment.payment').getOrCreateStripeCustomer(buyer_id);

      // Attach payment method in Stripe
      const attachedMethod = await strapi.service('api::payment.payment').attachStripePaymentMethod(payment_method_id, (stripeCustomer as any).stripe_customer_id);

      // Save payment method locally
      const paymentMethod = await strapi.entityService.create('api::payment-method.payment-method' as any, {
        data: {
          buyer_id: buyer_id,
          stripe_customer: (stripeCustomer as any).id,
          stripe_payment_method_id: payment_method_id,
          type: attachedMethod.type,
          card_brand: attachedMethod.card?.brand,
          card_last4: attachedMethod.card?.last4,
          card_exp_month: attachedMethod.card?.exp_month,
          card_exp_year: attachedMethod.card?.exp_year,
          billing_details: attachedMethod.billing_details,
          is_default: set_as_default || false
        }
      });

      // If set as default, update other payment methods
      if (set_as_default) {
        await strapi.service('api::payment.payment').setDefaultPaymentMethod((stripeCustomer as any).id, payment_method_id);
      }

      return ctx.send({
        data: paymentMethod,
        meta: { message: 'Payment method attached successfully' }
      });
    } catch (error) {
      return ctx.badRequest('Failed to attach payment method', { error: error.message });
    }
  },

  // Detach payment method
  async detachPaymentMethod(ctx) {
    const { id } = ctx.params;

    try {
      const paymentMethod = await strapi.entityService.findOne('api::payment-method.payment-method' as any, id);
      if (!paymentMethod) {
        return ctx.notFound('Payment method not found');
      }

      // Detach from Stripe
      await strapi.service('api::payment.payment').detachStripePaymentMethod((paymentMethod as any).stripe_payment_method_id);

      // Delete local record
      await strapi.entityService.delete('api::payment-method.payment-method' as any, id);

      return ctx.send({
        data: null,
        meta: { message: 'Payment method detached successfully' }
      });
    } catch (error) {
      return ctx.badRequest('Failed to detach payment method', { error: error.message });
    }
  }
}));
