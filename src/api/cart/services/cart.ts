/**
 * cart service
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreService('api::cart.cart', ({ strapi }) => ({
  // Recalculate cart totals
  async recalculateTotals(cartId: string) {
    try {
      const cart = await strapi.entityService.findOne('api::cart.cart', cartId, {
        populate: ['items', 'items.product', 'items.variant']
      });

      if (!cart || !(cart as any).items) {
        return;
      }

      let subtotal = 0;
      let discount = 0;
      let tax = 0;
      let shipping = 0;

      // Calculate subtotal
      for (const item of (cart as any).items) {
        subtotal += item.price * item.quantity;
      }

      // TODO: Apply coupon discounts
      if ((cart as any).coupon_codes && Array.isArray((cart as any).coupon_codes) && (cart as any).coupon_codes.length > 0) {
        // Calculate discount based on coupon codes
        discount = await this.calculateDiscount(subtotal, (cart as any).coupon_codes);
      }

      // TODO: Calculate tax based on location
      tax = this.calculateTax(subtotal - discount, (cart as any).metadata?.shipping_address);

      // TODO: Calculate shipping based on weight and location
      shipping = this.calculateShipping((cart as any).items, (cart as any).metadata?.shipping_address);

      const total = subtotal - discount + tax + shipping;

      // Update cart totals
      await strapi.entityService.update('api::cart.cart', cartId, {
        data: {
          totals: {
            subtotal,
            discount,
            tax,
            shipping,
            total
          }
        }
      });

      return {
        subtotal,
        discount,
        tax,
        shipping,
        total
      };
    } catch (error) {
      strapi.log.error('Error recalculating cart totals:', error);
      throw error;
    }
  },

  // Calculate discount based on coupon codes
  async calculateDiscount(subtotal: number, couponCodes: string[]) {
    // TODO: Implement actual coupon validation and calculation
    // For now, return 0
    return 0;
  },

  // Calculate tax based on subtotal and location
  calculateTax(subtotal: number, shippingAddress?: any) {
    // TODO: Implement tax calculation based on location
    // For now, return 0
    return 0;
  },

  // Calculate shipping based on items and location
  calculateShipping(items: any[], shippingAddress?: any) {
    // TODO: Implement shipping calculation
    // For now, return 0
    return 0;
  },

  // Create inventory reservations for cart items
  async createReservations(cartId: string) {
    try {
      const cart = await strapi.entityService.findOne('api::cart.cart', cartId, {
        populate: ['items', 'items.variant']
      });

      if (!cart || !(cart as any).items) {
        return [];
      }

      const reservations = [];

      for (const item of (cart as any).items) {
        if (item.variant) {
          // Check inventory availability
          const inventoryLevel = await strapi.entityService.findMany('api::inventory-level.inventory-level', {
            filters: {
              variant: item.variant.id
            }
          });

          if (inventoryLevel && inventoryLevel.length > 0) {
            const available = inventoryLevel[0].on_hand - inventoryLevel[0].allocated;
            
            if (available < item.quantity) {
              throw new Error(`Insufficient inventory for ${item.variant.sku}`);
            }

            // Create reservation
            const reservation = await strapi.entityService.create('api::inventory-reservation.inventory-reservation' as any, {
              data: {
                reservation_id: this.generateReservationId(),
                cart: cartId,
                variant: item.variant.id,
                quantity: item.quantity,
                status: 'active',
                expires_at: new Date(Date.now() + 15 * 60 * 1000).toISOString(), // 15 minutes
                metadata: {
                  cartItemId: item.id,
                  sku: item.sku
                } as any
              }
            });

            // Update inventory allocation
            await strapi.entityService.update('api::inventory-level.inventory-level', inventoryLevel[0].id, {
              data: {
                allocated: inventoryLevel[0].allocated + item.quantity
              }
            });

            reservations.push(reservation);
          }
        }
      }

      return reservations;
    } catch (error) {
      strapi.log.error('Error creating reservations:', error);
      throw error;
    }
  },

  // Release inventory reservations
  async releaseReservations(cartId: string) {
    try {
      const reservations = await strapi.entityService.findMany('api::inventory-reservation.inventory-reservation' as any, {
        filters: {
          cart: cartId,
          status: 'active'
        },
        populate: ['variant']
      });

      for (const reservation of (reservations as any)) {
        // Update reservation status
        await strapi.entityService.update('api::inventory-reservation.inventory-reservation' as any, reservation.id, {
          data: {
            status: 'released'
          }
        });

        // Release inventory allocation
        const inventoryLevel = await strapi.entityService.findMany('api::inventory-level.inventory-level', {
          filters: {
            variant: reservation.variant.id
          }
        });

        if (inventoryLevel && inventoryLevel.length > 0) {
          await strapi.entityService.update('api::inventory-level.inventory-level', inventoryLevel[0].id, {
            data: {
              allocated: Math.max(0, inventoryLevel[0].allocated - reservation.quantity)
            }
          });
        }
      }

      return reservations;
    } catch (error) {
      strapi.log.error('Error releasing reservations:', error);
      throw error;
    }
  },

  // Generate unique reservation ID
  generateReservationId() {
    return `res_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  },

  // Mark abandoned carts
  async markAbandonedCarts() {
    try {
      const expiredCarts = await strapi.entityService.findMany('api::cart.cart', {
        filters: {
          status: 'active',
          expires_at: {
            $lt: new Date()
          }
        }
      });

      for (const cart of (expiredCarts as any)) {
        // Release reservations
        await this.releaseReservations(cart.id);

        // Mark cart as abandoned
        await strapi.entityService.update('api::cart.cart', cart.id, {
          data: {
            status: 'abandoned'
          }
        });

        // Emit abandoned cart event
        strapi.eventHub.emit('cart.abandoned', { cart });
      }

      return (expiredCarts as any).length;
    } catch (error) {
      strapi.log.error('Error marking abandoned carts:', error);
      throw error;
    }
  },

  // Clean up expired reservations
  async cleanupExpiredReservations() {
    try {
      const expiredReservations = await strapi.entityService.findMany('api::inventory-reservation.inventory-reservation' as any, {
        filters: {
          status: 'active',
          expires_at: {
            $lt: new Date()
          }
        },
        populate: ['variant']
      });

      for (const reservation of (expiredReservations as any)) {
        // Release inventory allocation
        const inventoryLevel = await strapi.entityService.findMany('api::inventory-level.inventory-level', {
          filters: {
            variant: reservation.variant.id
          }
        });

        if (inventoryLevel && inventoryLevel.length > 0) {
          await strapi.entityService.update('api::inventory-level.inventory-level', inventoryLevel[0].id, {
            data: {
              allocated: Math.max(0, inventoryLevel[0].allocated - reservation.quantity)
            }
          });
        }

        // Update reservation status
        await strapi.entityService.update('api::inventory-reservation.inventory-reservation' as any, reservation.id, {
          data: {
            status: 'released'
          }
        });

        // Emit reservation released event
        strapi.eventHub.emit('cart.reservation.released', { reservation });
      }

      return (expiredReservations as any).length;
    } catch (error) {
      strapi.log.error('Error cleaning up expired reservations:', error);
      throw error;
    }
  }
}));