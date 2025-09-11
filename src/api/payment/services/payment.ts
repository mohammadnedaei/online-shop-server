/**
 * payment service
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreService('api::payment.payment' as any as any, ({ strapi }) => ({
  // Initialize Stripe
  getStripe() {
    const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
    return stripe;
  },

  // Get or create Stripe customer
  async getOrCreateStripeCustomer(buyerId) {
    try {
      // Check if customer already exists
      const existingCustomer = await strapi.entityService.findMany('api::stripe-customer.stripe-customer' as any, {
        filters: { buyer_id: buyerId }
      });

      if (existingCustomer && Array.isArray(existingCustomer) && existingCustomer.length > 0) {
        return existingCustomer[0];
      }

      // Create customer in Stripe
      const stripe = this.getStripe();
      const stripeCustomer = await stripe.customers.create({
        metadata: {
          buyer_id: buyerId || 'guest'
        }
      });

      // Save customer locally
      const customer = await strapi.entityService.create('api::stripe-customer.stripe-customer' as any, {
        data: {
          buyer_id: buyerId,
          stripe_customer_id: stripeCustomer.id,
          metadata: {
            created_via: 'api'
          } as any
        }
      });

      return customer;
    } catch (error) {
      strapi.log.error('Error creating Stripe customer:', error);
      throw error;
    }
  },

  // Create Stripe PaymentIntent
  async createStripePaymentIntent(params) {
    try {
      const stripe = this.getStripe();
      const paymentIntent = await stripe.paymentIntents.create({
        amount: params.amount,
        currency: params.currency,
        customer: params.customer,
        payment_method: params.payment_method,
        capture_method: params.capture_method,
        metadata: params.metadata,
        automatic_payment_methods: {
          enabled: true
        }
      });

      return paymentIntent;
    } catch (error) {
      strapi.log.error('Error creating Stripe PaymentIntent:', error);
      throw error;
    }
  },

  // Capture Stripe payment
  async captureStripePayment(paymentIntentId) {
    try {
      const stripe = this.getStripe();
      const paymentIntent = await stripe.paymentIntents.capture(paymentIntentId);
      return paymentIntent;
    } catch (error) {
      strapi.log.error('Error capturing Stripe payment:', error);
      throw error;
    }
  },

  // Create Stripe refund
  async createStripeRefund(params) {
    try {
      const stripe = this.getStripe();
      const refund = await stripe.refunds.create({
        payment_intent: params.payment_intent,
        amount: params.amount,
        reason: params.reason
      });
      return refund;
    } catch (error) {
      strapi.log.error('Error creating Stripe refund:', error);
      throw error;
    }
  },

  // Attach Stripe payment method
  async attachStripePaymentMethod(paymentMethodId, customerId) {
    try {
      const stripe = this.getStripe();
      const paymentMethod = await stripe.paymentMethods.attach(paymentMethodId, {
        customer: customerId
      });
      return paymentMethod;
    } catch (error) {
      strapi.log.error('Error attaching Stripe payment method:', error);
      throw error;
    }
  },

  // Detach Stripe payment method
  async detachStripePaymentMethod(paymentMethodId) {
    try {
      const stripe = this.getStripe();
      const paymentMethod = await stripe.paymentMethods.detach(paymentMethodId);
      return paymentMethod;
    } catch (error) {
      strapi.log.error('Error detaching Stripe payment method:', error);
      throw error;
    }
  },

  // Set default payment method
  async setDefaultPaymentMethod(customerId, paymentMethodId) {
    try {
      // Update Stripe customer
      const stripe = this.getStripe();
      await stripe.customers.update(customerId, {
        invoice_settings: {
          default_payment_method: paymentMethodId
        }
      });

      // Update local customer record
      await strapi.entityService.update('api::stripe-customer.stripe-customer' as any, customerId, {
        data: {
          default_payment_method_id: paymentMethodId
        }
      });

      // Update other payment methods to not be default
      const otherMethods = await strapi.entityService.findMany('api::payment-method.payment-method' as any, {
        filters: {
          stripe_customer: customerId,
          stripe_payment_method_id: { $ne: paymentMethodId }
        }
      });

      for (const method of (otherMethods as any)) {
        await strapi.entityService.update('api::payment-method.payment-method' as any, method.id, {
          data: { is_default: false as any }
        });
      }
    } catch (error) {
      strapi.log.error('Error setting default payment method:', error);
      throw error;
    }
  },

  // Create ledger entry
  async createLedgerEntry(paymentId, entryType, amount, currency, metadata = {}) {
    try {
      const ledgerEntry = await strapi.entityService.create('api::payment-ledger.payment-ledger' as any, {
        data: {
          payment: paymentId,
          entry_type: entryType,
          amount: amount,
          currency: currency,
          metadata: metadata as any
        }
      });

      return ledgerEntry;
    } catch (error) {
      strapi.log.error('Error creating ledger entry:', error);
      throw error;
    }
  },

  // Process Stripe webhook event
  async processWebhookEvent(event) {
    try {
      const { type, data } = event;

      switch (type) {
        case 'payment_intent.succeeded':
          await this.handlePaymentIntentSucceeded(data.object);
          break;
        case 'payment_intent.payment_failed':
          await this.handlePaymentIntentFailed(data.object);
          break;
        case 'charge.refunded':
          await this.handleChargeRefunded(data.object);
          break;
        case 'invoice.payment_succeeded':
          await this.handleInvoicePaymentSucceeded(data.object);
          break;
        default:
          strapi.log.info(`Unhandled webhook event type: ${type}`);
      }
    } catch (error) {
      strapi.log.error('Error processing webhook event:', error);
      throw error;
    }
  },

  // Handle payment intent succeeded
  async handlePaymentIntentSucceeded(paymentIntent) {
    try {
      const payment = await strapi.entityService.findMany('api::payment.payment' as any, {
        filters: { stripe_payment_intent_id: paymentIntent.id }
      });

      if (payment && Array.isArray(payment) && payment.length > 0) {
        const paymentRecord = payment[0];
        
        // Update payment status
        await strapi.entityService.update('api::payment.payment' as any, paymentRecord.id, {
          data: {
            status: 'succeeded',
            captured_at: new Date().toISOString(),
            stripe_charge_id: paymentIntent.charges?.data?.[0]?.id,
            provider_response: paymentIntent
          }
        });

        // Update order payment status
        await strapi.entityService.update('api::order.order', (paymentRecord as any).order, {
          data: {
            payment_status: 'paid'
          } as any
        });

        // Create ledger entry
        await this.createLedgerEntry((paymentRecord as any).id, 'capture', (paymentRecord as any).amount, (paymentRecord as any).currency, {
          stripe_payment_intent_id: paymentIntent.id,
          stripe_charge_id: paymentIntent.charges?.data?.[0]?.id
        });

        // Emit event
        strapi.eventHub.emit('payment.captured', {
          payment_id: (paymentRecord as any).id,
          stripe_payment_intent_id: paymentIntent.id,
          amount: (paymentRecord as any).amount
        });
      }
    } catch (error) {
      strapi.log.error('Error handling payment intent succeeded:', error);
      throw error;
    }
  },

  // Handle payment intent failed
  async handlePaymentIntentFailed(paymentIntent) {
    try {
      const payment = await strapi.entityService.findMany('api::payment.payment' as any, {
        filters: { stripe_payment_intent_id: paymentIntent.id }
      });

      if (payment && Array.isArray(payment) && payment.length > 0) {
        const paymentRecord = payment[0];
        
        // Update payment status
        await strapi.entityService.update('api::payment.payment' as any, paymentRecord.id, {
          data: {
            status: 'failed',
            failed_at: new Date().toISOString(),
            provider_response: paymentIntent
          }
        });

        // Update order payment status
        await strapi.entityService.update('api::order.order', (paymentRecord as any).order, {
          data: {
            payment_status: 'failed'
          } as any
        });

        // Emit event
        strapi.eventHub.emit('payment.failed', {
          payment_id: (paymentRecord as any).id,
          reason: paymentIntent.last_payment_error?.message
        });
      }
    } catch (error) {
      strapi.log.error('Error handling payment intent failed:', error);
      throw error;
    }
  },

  // Handle charge refunded
  async handleChargeRefunded(charge) {
    try {
      const payment = await strapi.entityService.findMany('api::payment.payment' as any, {
        filters: { stripe_charge_id: charge.id }
      });

      if (payment && Array.isArray(payment) && payment.length > 0) {
        const paymentRecord = payment[0];
        
        // Update refund total
        const refundTotal = ((paymentRecord as any).refund_total || 0) + (charge.amount_refunded / 100);
        const newStatus = refundTotal >= (paymentRecord as any).amount ? 'refunded' : 'partially_refunded';
        
        await strapi.entityService.update('api::payment.payment' as any, paymentRecord.id, {
          data: {
            refund_total: refundTotal,
            status: newStatus
          }
        });

        // Update order payment status
        const orderPaymentStatus = newStatus === 'refunded' ? 'refunded' : 'partially_refunded';
        await strapi.entityService.update('api::order.order', (paymentRecord as any).order, {
          data: {
            payment_status: orderPaymentStatus
          } as any
        });

        // Emit event
        strapi.eventHub.emit('payment.refunded', {
          payment_id: (paymentRecord as any).id,
          amount: charge.amount_refunded / 100
        });
      }
    } catch (error) {
      strapi.log.error('Error handling charge refunded:', error);
      throw error;
    }
  },

  // Handle invoice payment succeeded
  async handleInvoicePaymentSucceeded(invoice) {
    try {
      // This would be used if you're using Stripe Invoicing
      // Link invoice to order/payments if needed
      strapi.log.info('Invoice payment succeeded:', invoice.id);
    } catch (error) {
      strapi.log.error('Error handling invoice payment succeeded:', error);
      throw error;
    }
  }
}));
