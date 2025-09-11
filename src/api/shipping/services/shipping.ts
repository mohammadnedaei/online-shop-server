/**
 * shipping service
 */

export default {
  // Generate cache key for shipping rates
  generateCacheKey(params) {
    const { origin, destination, weight, items, currency } = params;
    const keyData = {
      origin,
      destination,
      weight,
      items: items || [],
      currency
    };
    return Buffer.from(JSON.stringify(keyData)).toString('base64');
  },

  // Calculate shipping rates
  async calculateShippingRates(params) {
    const { origin, destination, weight, items, currency } = params;
    
    // Get active shipping methods
    const methods = await strapi.entityService.findMany('api::shipping-method.shipping-method' as any, {
      filters: { is_active: true }
    });

    const rates = [];

    if (Array.isArray(methods)) {
      for (const method of methods) {
        const methodData = method as any;
        const rate = await this.calculateMethodRate(methodData, {
          origin,
          destination,
          weight,
          items,
          currency
        });

        if (rate) {
          rates.push({
            method_id: methodData.id,
            method_code: methodData.code,
            method_name: methodData.name,
            ...rate
          });
        }
      }
    }

    return {
      origin,
      destination,
      weight,
      currency,
      rates,
      calculated_at: new Date().toISOString()
    };
  },

  // Calculate rate for a specific method
  async calculateMethodRate(method, params) {
    const { origin, destination, weight, items, currency } = params;
    const { type, config, zones } = method;

    // Check if destination is in supported zones
    if (zones && !this.isDestinationInZones(destination, zones)) {
      return null;
    }

    switch (type) {
      case 'flat':
        return this.calculateFlatRate(config, weight, currency);
      
      case 'table':
        return this.calculateTableRate(config, weight, currency);
      
      case 'carrier_rate':
        return await this.calculateCarrierRate(config, {
          origin,
          destination,
          weight,
          items,
          currency
        });
      
      default:
        return null;
    }
  },

  // Check if destination is in supported zones
  isDestinationInZones(destination, zones) {
    if (!zones || !Array.isArray(zones)) return true;
    
    return zones.some(zone => {
      if (zone.countries && Array.isArray(zone.countries)) {
        return zone.countries.includes(destination.country);
      }
      if (zone.regions && Array.isArray(zone.regions)) {
        return zone.regions.includes(destination.region);
      }
      if (zone.postal_codes && Array.isArray(zone.postal_codes)) {
        return zone.postal_codes.includes(destination.postal_code);
      }
      return false;
    });
  },

  // Calculate flat rate
  calculateFlatRate(config, weight, currency) {
    const { base_price, price_per_kg, min_price, max_price } = config;
    
    let price = base_price || 0;
    if (price_per_kg && weight) {
      price += (price_per_kg * weight);
    }

    if (min_price && price < min_price) {
      price = min_price;
    }
    if (max_price && price > max_price) {
      price = max_price;
    }

    return {
      price,
      currency,
      estimated_days: config.estimated_days || 3,
      description: config.description || 'Standard shipping'
    };
  },

  // Calculate table rate
  calculateTableRate(config, weight, currency) {
    const { price_table } = config;
    
    if (!price_table || !Array.isArray(price_table)) {
      return null;
    }

    // Find matching rate based on weight
    const matchingRate = price_table.find(rate => {
      const minWeight = rate.min_weight || 0;
      const maxWeight = rate.max_weight || Infinity;
      return weight >= minWeight && weight <= maxWeight;
    });

    if (!matchingRate) {
      return null;
    }

    return {
      price: matchingRate.price,
      currency,
      estimated_days: matchingRate.estimated_days || 3,
      description: matchingRate.description || 'Table rate shipping'
    };
  },

  // Calculate carrier rate (mock implementation)
  async calculateCarrierRate(config, params) {
    const { carrier, api_key, base_url } = config;
    const { origin, destination, weight, currency } = params;

    // This is a mock implementation
    // In a real implementation, you would call the carrier's API
    const mockRates = {
      'ups': { price: 15.99, estimated_days: 2 },
      'fedex': { price: 18.50, estimated_days: 1 },
      'dhl': { price: 22.00, estimated_days: 3 },
      'usps': { price: 12.99, estimated_days: 4 }
    };

    const carrierRate = mockRates[carrier] || { price: 20.00, estimated_days: 3 };

    return {
      price: carrierRate.price,
      currency,
      estimated_days: carrierRate.estimated_days,
      description: `${carrier.toUpperCase()} shipping`,
      carrier,
      tracking_available: true
    };
  }
};
