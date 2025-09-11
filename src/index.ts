export default {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * This gives you an opportunity to extend code.
   */
  register(/*{ strapi }*/) {},

  /**
   * An asynchronous bootstrap function that runs before
   * your application gets started.
   *
   * This gives you an opportunity to set up your data model,
   * run jobs, or perform some special logic.
   */
  async bootstrap({ strapi }) {
    // Initialize background cleanup tasks
    try {
      const cleanupService = strapi.service('api::background-jobs.cleanup');
      if (cleanupService) {
        cleanupService.scheduleCleanupTasks();
        strapi.log.info('Background cleanup tasks initialized');
      }
    } catch (error) {
      strapi.log.warn('Could not initialize background cleanup tasks:', error.message);
    }

    // Emit startup event
    strapi.eventHub.emit('server.started', { timestamp: new Date() });
  },
};