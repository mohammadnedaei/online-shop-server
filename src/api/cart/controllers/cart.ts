/**
 * cart controller
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreController('api::cart.cart', ({ strapi }) => ({
  // Create or get existing cart
  async create(ctx) {
    const { owner_id, session_id, currency = 'USD' } = ctx.request.body;
    
    try {
      // Check if cart already exists
      const existingCart = await strapi.entityService.findMany('api::cart.cart', {
        filters: {
          $or: [
            { owner_id: owner_id || null },
            { session_id: session_id || null }
          ],
          status: 'active'
        },
        populate: ['items', 'items.product', 'items.variant']
      });

      if (existingCart && Array.isArray(existingCart) && existingCart.length > 0) {
        return ctx.send({
          data: existingCart[0],
          meta: { message: 'Existing cart retrieved' }
        });
      }

      // Create new cart
      const cart = await strapi.entityService.create('api::cart.cart', {
        data: {
          owner_id: owner_id || null,
          session_id: session_id || null,
          currency,
          status: 'active',
          totals: {
            subtotal: 0,
            discount: 0,
            tax: 0,
            shipping: 0,
            total: 0
          },
          expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
        },
        populate: ['items', 'items.product', 'items.variant']
      });

      return ctx.send({
        data: cart,
        meta: { message: 'Cart created successfully' }
      });
    } catch (error) {
      return ctx.badRequest('Failed to create cart', { error: error.message });
    }
  },

  // Add or update item in cart
  async addItem(ctx) {
    const { id } = ctx.params;
    const { product_id, variant_id, quantity, attributes = {} } = ctx.request.body;

    try {
      // Get cart
      const cart = await strapi.entityService.findOne('api::cart.cart', id, {
        populate: ['items', 'items.product', 'items.variant']
      });

      if (!cart) {
        return ctx.notFound('Cart not found');
      }

      if (cart.status !== 'active') {
        return ctx.badRequest('Cannot modify inactive cart');
      }

      // Get product and variant details
      const product = await strapi.entityService.findOne('api::product.product', product_id, {
        populate: ['variants', 'variants.inventory_levels']
      });

      if (!product) {
        return ctx.notFound('Product not found');
      }

      let variant = null;
      if (variant_id) {
        variant = await strapi.entityService.findOne('api::product-variant.product-variant', variant_id, {
          populate: ['inventory_levels']
        });
      }

      // Get effective price
      const price = variant?.price || (product as any).price;
      const currency = cart.currency;

      // Check if item already exists in cart
      const existingItem = (cart as any).items?.find((item: any) => 
        item.product.id === product_id && 
        item.variant?.id === variant_id
      );

      if (existingItem) {
        // Update quantity
        const newQuantity = existingItem.quantity + quantity;
        
        // Check inventory
        const inventoryLevel = variant?.inventory_levels?.[0] || (product as any).variants?.[0]?.inventory_levels?.[0];
        if (inventoryLevel && newQuantity > inventoryLevel.on_hand) {
          return ctx.badRequest('Insufficient inventory');
        }

        const updatedItem = await strapi.entityService.update('api::cart-item.cart-item' as any, existingItem.id, {
          data: {
            quantity: newQuantity,
            price,
            attributes: { ...existingItem.attributes, ...attributes }
          }
        });

        // Recalculate totals
        await strapi.service('api::cart.cart').recalculateTotals(id);

        return ctx.send({
          data: updatedItem,
          meta: { message: 'Item quantity updated' }
        });
      } else {
        // Add new item
        const newItem = await strapi.entityService.create('api::cart-item.cart-item' as any, {
          data: {
            cart: id,
            product: product_id,
            variant: variant_id || null,
            sku: variant?.sku || (product as any).sku,
            quantity,
            price,
            currency,
            attributes
          }
        });

        // Recalculate totals
        await strapi.service('api::cart.cart').recalculateTotals(id);

        return ctx.send({
          data: newItem,
          meta: { message: 'Item added to cart' }
        });
      }
    } catch (error) {
      return ctx.badRequest('Failed to add item to cart', { error: error.message });
    }
  },

  // Remove item from cart
  async removeItem(ctx) {
    const { id, itemId } = ctx.params;

    try {
      const cart = await strapi.entityService.findOne('api::cart.cart', id);
      if (!cart) {
        return ctx.notFound('Cart not found');
      }

      if (cart.status !== 'active') {
        return ctx.badRequest('Cannot modify inactive cart');
      }

      await strapi.entityService.delete('api::cart-item.cart-item' as any, itemId);

      // Recalculate totals
      await strapi.service('api::cart.cart').recalculateTotals(id);

      return ctx.send({
        data: null,
        meta: { message: 'Item removed from cart' }
      });
    } catch (error) {
      return ctx.badRequest('Failed to remove item from cart', { error: error.message });
    }
  },

  // Apply coupon
  async applyCoupon(ctx) {
    const { id } = ctx.params;
    const { coupon_code } = ctx.request.body;

    try {
      const cart = await strapi.entityService.findOne('api::cart.cart', id, {
        populate: ['items', 'items.product', 'items.variant']
      });

      if (!cart) {
        return ctx.notFound('Cart not found');
      }

      if (cart.status !== 'active') {
        return ctx.badRequest('Cannot modify inactive cart');
      }

      // TODO: Implement coupon validation logic
      // For now, just add to coupon_codes array
      const updatedCouponCodes = [...((cart as any).coupon_codes || []), coupon_code];

      await strapi.entityService.update('api::cart.cart', id, {
        data: {
          coupon_codes: updatedCouponCodes
        }
      });

      // Recalculate totals with coupon
      await strapi.service('api::cart.cart').recalculateTotals(id);

      return ctx.send({
        data: { coupon_code },
        meta: { message: 'Coupon applied successfully' }
      });
    } catch (error) {
      return ctx.badRequest('Failed to apply coupon', { error: error.message });
    }
  },

  // Checkout cart
  async checkout(ctx) {
    const { id } = ctx.params;
    const { payment_method, shipping_address, billing_address } = ctx.request.body;

    try {
      const cart = await strapi.entityService.findOne('api::cart.cart', id, {
        populate: ['items', 'items.product', 'items.variant', 'reservations']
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

      // Create inventory reservations
      const reservations = await strapi.service('api::cart.cart').createReservations(id);

      // TODO: Process payment
      // TODO: Create order
      // TODO: Send confirmation email

      // Mark cart as checked out
      await strapi.entityService.update('api::cart.cart', id, {
        data: {
          status: 'checked_out'
        }
      });

      return ctx.send({
        data: {
          cart_id: id,
          reservations,
          order_id: null, // TODO: Return actual order ID
          status: 'checkout_completed'
        },
        meta: { message: 'Checkout completed successfully' }
      });
    } catch (error) {
      return ctx.badRequest('Checkout failed', { error: error.message });
    }
  },

  // Get cart with full details
  async findOne(ctx) {
    const { id } = ctx.params;

    try {
      const cart = await strapi.entityService.findOne('api::cart.cart', id, {
        populate: [
          'items',
          'items.product',
          'items.variant',
          'reservations',
          'reservations.variant'
        ]
      });

      if (!cart) {
        return ctx.notFound('Cart not found');
      }

      return ctx.send({ data: cart });
    } catch (error) {
      return ctx.badRequest('Failed to retrieve cart', { error: error.message });
    }
  }
}));
