export default {
  config: {
    locales: ['en'],
  },
  bootstrap(app) {
    // Custom configuration for product status field
    app.registerPlugin({
      id: 'product-status-field-fix',
      name: 'Product Status Field Fix',
    });
  },
};