# Product Price API

## Overview
The Product Price API manages pricing information for product variants, supporting multiple currencies, time-based pricing, and different price types. It enables complex pricing strategies including promotions, sales, and channel-specific pricing.

## Purpose
- Manage variant pricing across multiple currencies
- Support time-based pricing (promotions, sales periods)
- Handle different price types (base, sale, promotional)
- Provide price history and analytics
- Enable dynamic pricing strategies

## Schema Structure

### Main Fields
- `amount` - Price amount (required, decimal)
- `currency` - ISO currency code (required, 3 characters)
- `type` - Price type: base, sale, promo, channel_override
- `starts_at` - Price validity start date/time
- `ends_at` - Price validity end date/time
- `source` - Price source/origin identifier

### Relationships
- `variant` - Many-to-one with product-variant

### Price Types
- **base** - Standard product pricing
- **sale** - Sale/discount pricing
- **promo** - Promotional pricing (highest priority)
- **channel_override** - Channel-specific pricing

## API Endpoints

### Standard CRUD Operations
- `GET /api/product-prices` - List all prices (active by default)
- `GET /api/product-prices/:id` - Get single price record
- `POST /api/product-prices` - Create new price
- `PUT /api/product-prices/:id` - Update price
- `DELETE /api/product-prices/:id` - Delete price

### Custom Endpoints

#### Effective Pricing
- `GET /api/product-prices/effective` - Get effective prices for variants
  - Query parameters:
    - `variantIds` - Array of variant IDs (required)
    - `currency` - Currency code (default: USD)
  - Returns current effective price for each variant

#### Price History
- `GET /api/product-prices/variants/:variantId/history` - Get price history
  - Query parameters:
    - `currency` - Currency code (default: USD)
    - `limit` - Number of historical records (default: 50)
  - Returns price changes over time with analysis

#### Promotion Management
- `POST /api/product-prices/promotions` - Create promotional price
  - Body parameters:
    - `variantId` - Target variant (required)
    - `amount` - Promotional price (required)
    - `currency` - Currency code (required)
    - `starts_at` - Start date/time
    - `ends_at` - End date/time
    - `source` - Promotion source/campaign

## Features

### Enhanced Population
- Automatic population of variant and product information
- Active price filtering by default (excludes expired prices)
- Optimized queries with date-based filtering

### Price Hierarchy
The system determines effective pricing using this hierarchy:
1. **Promotional prices** (type: promo) - Highest priority
2. **Sale prices** (type: sale) - Medium priority  
3. **Base prices** (type: base) - Default pricing
4. **Channel overrides** (type: channel_override) - Context-specific

### Date-Based Validity
- Prices can have start and end dates
- Automatic filtering of expired prices
- Support for future-dated price changes

### Price Analytics
- Price trend analysis (increasing/decreasing/stable)
- Historical price tracking
- Statistical calculations (min, max, average)

## Usage Examples

### Get Effective Prices
```
GET /api/product-prices/effective?variantIds[]=var1&variantIds[]=var2&currency=USD
```

### Create Promotional Price
```
POST /api/product-prices/promotions
Content-Type: application/json

{
  "variantId": "variant_123",
  "amount": 19.99,
  "currency": "USD",
  "starts_at": "2024-01-20T00:00:00Z",
  "ends_at": "2024-01-27T23:59:59Z",
  "source": "week_sale_campaign"
}
```

### Get Price History
```
GET /api/product-prices/variants/variant_123/history?currency=USD&limit=20
```

## Response Examples

### Effective Prices Response
```json
{
  "data": [
    {
      "variant_id": "variant_123",
      "variant": {
        "sku": "SHIRT-L-BLUE"
      },
      "effective_price": {
        "id": "price_456",
        "amount": 24.99,
        "currency": "USD",
        "type": "sale",
        "starts_at": "2024-01-15T00:00:00Z",
        "ends_at": "2024-01-31T23:59:59Z"
      },
      "all_prices": [...],
      "has_promotion": false,
      "has_sale": true,
      "calculated_at": "2024-01-15T10:30:00Z"
    }
  ]
}
```

### Price History Response
```json
{
  "data": {
    "prices": [
      {
        "amount": 29.99,
        "type": "base",
        "createdAt": "2024-01-01T00:00:00Z"
      },
      {
        "amount": 24.99,
        "type": "sale", 
        "createdAt": "2024-01-15T00:00:00Z"
      }
    ],
    "analysis": {
      "total_changes": 2,
      "price_trend": "decreasing",
      "lowest_price": 24.99,
      "highest_price": 29.99,
      "current_price": 24.99,
      "average_price": 27.49
    }
  }
}
```

## Price Management Workflows

### Creating Base Pricing
1. Create variant
2. Set base price with type "base"
3. System uses this as default pricing

### Running a Sale
1. Create sale price with type "sale"
2. Set start/end dates for sale period
3. System automatically uses sale price during valid period
4. Reverts to base price after sale ends

### Promotional Campaigns
1. Create promotional price with type "promo"
2. Set campaign dates and source tracking
3. Promotional price takes precedence over sale/base
4. Track campaign performance via source field

### Price History Tracking
1. All price changes are preserved
2. Historical analysis shows pricing trends
3. Support for pricing strategy optimization

## Data Flow
1. Prices are created for specific variants
2. System automatically filters active/valid prices
3. Price hierarchy determines effective pricing
4. Historical data enables trend analysis
5. Date-based validity ensures accurate pricing

## Integration Points
- **Product Variant**: Core pricing relationship
- **Order System**: Price capture at order time
- **Campaign Management**: Promotional price creation
- **Analytics**: Price trend analysis
- **Multi-Currency**: Currency-specific pricing
- **Channel Management**: Channel-specific overrides

## Business Rules
- Each variant can have multiple prices per currency
- Only one active price per type/currency combination
- Promotional prices override sale prices
- Sale prices override base prices
- Expired prices are excluded from effective pricing
- Future-dated prices activate automatically
- Price history is preserved for analytics

## Validation Rules
- Amount must be positive decimal
- Currency must be valid 3-character ISO code
- Start date must be before end date
- Variant must exist
- Duplicate active prices per type/currency prevented

## Performance Considerations
- Date-based filtering optimized with database indexes
- Effective price calculations cached for high-traffic scenarios
- Price history queries limited to prevent large result sets
- Currency-specific filtering reduces data transfer
- Batch operations supported for bulk price updates
