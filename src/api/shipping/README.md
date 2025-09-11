# Shipping & Delivery API

## Overview
The Shipping & Delivery system provides comprehensive shipping management including rate calculation, shipment tracking, and carrier integration.

## Content Types

### Shipping Method
- **Purpose**: Define shipping methods with zones and pricing
- **Key Fields**:
  - `code`: Unique identifier
  - `name`: Display name
  - `zones`: Supported regions/countries
  - `type`: Pricing type (flat, table, carrier_rate)
  - `config`: Pricing configuration
  - `is_active`: Enable/disable method

### Shipment
- **Purpose**: Track individual shipments and deliveries
- **Key Fields**:
  - `shipment_number`: Unique tracking number
  - `order`: Related order
  - `shipping_method`: Snapshot of method used
  - `items`: Items being shipped
  - `weight`: Package weight
  - `dimensions`: Package dimensions
  - `status`: Current status (pending, in_transit, delivered, returned)
  - `tracking_number`: Carrier tracking number
  - `carrier`: Shipping carrier
  - `label_key`: S3 key for shipping label

### Shipping Rates Cache
- **Purpose**: Cache calculated rates for performance
- **Key Fields**:
  - `key`: Unique cache key
  - `response`: Cached rate response
  - `expires_at`: Cache expiration

## API Endpoints

### Shipping Rates
- `GET /api/shipping/rates` - Calculate shipping rates
- `GET /api/shipping/methods` - Get available shipping methods

### Shipments
- `GET /api/shipments` - List shipments
- `GET /api/shipments/:id` - Get specific shipment
- `POST /api/orders/:orderId/shipments` - Create shipment for order
- `POST /api/shipments/:id/mark-delivered` - Mark as delivered
- `PUT /api/shipments/:id/tracking` - Update tracking info

### Carrier Webhooks
- `POST /api/webhooks/carriers/:carrier` - Receive tracking updates

## Rate Calculation

### Supported Types
1. **Flat Rate**: Fixed price with optional per-kg pricing
2. **Table Rate**: Weight-based pricing tiers
3. **Carrier Rate**: Real-time carrier API integration

### Example Request
```json
{
  "origin": {
    "country": "US",
    "region": "CA",
    "postal_code": "90210"
  },
  "destination": {
    "country": "US",
    "region": "NY",
    "postal_code": "10001"
  },
  "weight": 2.5,
  "items": [
    {
      "sku": "PROD-001",
      "quantity": 1,
      "weight": 1.0
    }
  ],
  "currency": "USD"
}
```

## Shipment Management

### Creating Shipments
```json
{
  "items": [
    {
      "order_item_id": "item-123",
      "quantity": 1,
      "sku": "PROD-001"
    }
  ],
  "shipping_method": {
    "code": "standard",
    "name": "Standard Shipping",
    "type": "flat",
    "config": {
      "base_price": 15.00,
      "estimated_days": 3
    }
  },
  "ship_from_warehouse": "warehouse-1",
  "weight": {
    "value": 2.5,
    "unit": "kg"
  },
  "dimensions": {
    "length": 30,
    "width": 20,
    "height": 10,
    "unit": "cm"
  }
}
```

### Tracking Updates
```json
{
  "tracking_number": "TRK123456",
  "status": "in_transit",
  "carrier": "ups"
}
```

## Events

The system emits the following events:
- `shipment.created` - New shipment created
- `shipment.tracking.updated` - Tracking information updated
- `shipment.delivered` - Shipment marked as delivered
- `shipment.returned` - Shipment returned

## Configuration

### Environment Variables
- `STRIPE_SECRET_KEY` - For payment integration
- `STRIPE_WEBHOOK_SECRET` - For webhook verification
- `STRAPI_URL` - Base URL for webhook endpoints

### Carrier Integration
The system supports integration with major carriers:
- UPS
- FedEx
- DHL
- USPS

## Caching

Shipping rates are cached for performance:
- Default TTL: 60 minutes
- Cache key based on request parameters
- Automatic cleanup of expired entries

## Multi-Package Support

The system supports:
- Multiple shipments per order
- Multi-warehouse fulfillment
- Package splitting based on weight/dimensions
- Consolidated shipping labels

## Error Handling

All endpoints return appropriate HTTP status codes:
- `200` - Success
- `400` - Bad Request (missing parameters)
- `404` - Not Found
- `500` - Internal Server Error

## Testing

Use the provided `test-shipping-api.ps1` script to test all shipping functionality.
