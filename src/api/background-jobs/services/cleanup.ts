/**
 * Background cleanup service
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreService('api::background-jobs.cleanup' as any, ({ strapi }) => ({
  // Run all cleanup tasks
  async runCleanupTasks() {
    try {
      strapi.log.info('Starting background cleanup tasks...');

      // Clean up abandoned carts
      const abandonedCount = await strapi.service('api::cart.cart').markAbandonedCarts();
      strapi.log.info(`Marked ${abandonedCount} carts as abandoned`);

      // Clean up expired reservations
      const expiredReservations = await strapi.service('api::cart.cart').cleanupExpiredReservations();
      strapi.log.info(`Released ${expiredReservations} expired reservations`);

      return {
        abandonedCarts: abandonedCount,
        expiredReservations
      };
    } catch (error) {
      strapi.log.error('Error running cleanup tasks:', error);
      throw error;
    }
  },

  // Schedule cleanup tasks
  scheduleCleanupTasks() {
    // Run cleanup every 5 minutes
    setInterval(async () => {
      try {
        await this.runCleanupTasks();
      } catch (error) {
        strapi.log.error('Scheduled cleanup failed:', error);
      }
    }, 5 * 60 * 1000);

    strapi.log.info('Cleanup tasks scheduled to run every 5 minutes');
  }
}));
