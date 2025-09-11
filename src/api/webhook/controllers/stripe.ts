/**
 * Stripe webhook controller
 */

export default {
  // Handle Stripe webhooks
  async handleWebhook(ctx) {
    const { strapi } = ctx;
    const signature = ctx.request.headers['stripe-signature'];
    const payload = ctx.request.body;

    if (!signature) {
      return ctx.badRequest('Missing Stripe signature');
    }

    try {
      // Verify webhook signature
      const event = await strapi.service('api::webhook.stripe').verifyWebhookSignature(payload, signature);

      // Store raw event
      await strapi.entityService.create('api::stripe-event.stripe-event' as any, {
        data: {
          stripe_event_id: event.id,
          payload: event,
          verified: true as any,
          received_at: new Date().toISOString()
        }
      });

      // Process event asynchronously
      setImmediate(async () => {
        try {
          await strapi.service('api::payment.payment').processWebhookEvent(event);
          
          // Mark event as processed
          await strapi.entityService.update('api::stripe-event.stripe-event' as any, event.id, {
            data: {
              processed: true as any,
              processed_at: new Date().toISOString()
            }
          });
        } catch (error) {
          strapi.log.error('Error processing webhook event:', error);
        }
      });

      // Always respond with 200 OK
      return ctx.send({ received: true });
    } catch (error) {
      strapi.log.error('Webhook signature verification failed:', error);
      
      // Store unverified event
      try {
        await strapi.entityService.create('api::stripe-event.stripe-event' as any, {
          data: {
            stripe_event_id: payload.id || 'unknown',
            payload: payload,
            verified: false as any,
            received_at: new Date().toISOString()
          }
        });
      } catch (storeError) {
        strapi.log.error('Error storing unverified event:', storeError);
      }

      return ctx.badRequest('Invalid signature');
    }
  }
};
