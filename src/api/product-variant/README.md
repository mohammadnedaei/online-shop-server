# Product Variant API

## Overview
The Product Variant API manages SKU-level product data, representing specific variations of products with unique attributes, pricing, and inventory. Each variant belongs to a parent product and contains sellable unit information.

## Purpose
- Manage individual SKUs and their properties
- Handle variant-specific pricing and inventory
- Support product variations (size, color, style, etc.)
- Provide availability checking and stock management
- Enable variant-specific reviews and media

## Schema Structure

### Main Fields
- `sku` - Stock Keeping Unit identifier (required, unique)
- `barcode` - Product barcode/UPC
- `attributes` - Variant attributes like size, color (JSON)
- `price` - Base price (required)
- `currency` - Price currency (required, 3-char code)
- `list_price` - Suggested retail price
- `weight` - Product weight
- `dimensions` - Product dimensions (JSON)
- `is_active` - Variant active status
- `is_backorderable` - Allow backorders when out of stock
- `stock_policy` - Stock tracking policy: track, no_track, deny
- `image_ids` - Variant-specific image references (JSON)
- `shipping_class` - Shipping classification
- `serializable` - Requires serial number tracking
- `tax_class` - Tax classification

### Relationships
- `product` - Many-to-one with product (parent)
- `prices` - One-to-many with product-price
- `inventory_levels` - One-to-many with inventory-level
- `media` - One-to-many with product-media
- `bundle_components` - One-to-many with product-bundle
- `downloads` - One-to-many with product-download
- `reviews` - One-to-many with product-review

## API Endpoints

### Standard CRUD Operations
- `GET /api/product-variants` - List all variants with enhanced population
- `GET /api/product-variants/:id` - Get single variant with full details
- `POST /api/product-variants` - Create new variant
- `PUT /api/product-variants/:id` - Update variant
- `DELETE /api/product-variants/:id` - Delete variant

### Custom Endpoints

#### Variant Lookup
- `GET /api/product-variants/sku/:sku` - Find variant by SKU
  - Useful for barcode scanning and external system integration

#### Pricing Information
- `GET /api/product-variants/:id/pricing` - Get variant pricing details
  - Query parameters:
    - `currency` - Currency code (default: USD)
  - Returns effective pricing with price hierarchy

#### Inventory Management
- `GET /api/product-variants/:id/inventory` - Get inventory status
  - Returns comprehensive inventory metrics across all warehouses

- `GET /api/product-variants/:id/availability` - Check availability
  - Query parameters:
    - `quantity` - Quantity to check (default: 1)
  - Returns availability status with detailed reasoning

## Features

### Enhanced Population
- Automatic population of product, pricing, and inventory data
- Optimized queries with active price filtering
- Sorted media by position

### Computed Metrics
All variant responses include computed fields:
- `inventory_metrics` - On-hand, allocated, available, incoming quantities
- `effective_price` - Current effective price with type (promo/sale/base)
- `review_stats` - Variant-specific review statistics
- `computed_at` - Timestamp of computation

### Price Hierarchy
The system uses a price hierarchy to determine effective pricing:
1. **Promo prices** - Highest priority (temporary promotions)
2. **Sale prices** - Medium priority (sales/discounts)
3. **Base prices** - Default pricing

### Stock Policies
- **track** - Full inventory tracking with availability checks
- **no_track** - No inventory tracking (always available)
- **deny** - Block sales when out of stock (no backorders)

### Availability Logic
The availability checking considers:
- Variant active status
- Stock policy settings
- Current inventory levels
- Backorder capabilities
- Requested quantity

## Usage Examples

### List Variants with Details
```
GET /api/product-variants?populate=product,prices,inventory_levels,media
```

### Find by SKU
```
GET /api/product-variants/sku/SHIRT-L-BLUE
```

### Check Pricing
```
GET /api/product-variants/abc123/pricing?currency=USD
```

### Check Availability
```
GET /api/product-variants/abc123/availability?quantity=5
```

### Get Inventory Status
```
GET /api/product-variants/abc123/inventory
```

## Response Examples

### Variant with Computed Metrics
```json
{
  "data": {
    "id": "variant_123",
    "sku": "SHIRT-L-BLUE",
    "price": 29.99,
    "currency": "USD",
    "is_active": true,
    "stock_policy": "track",
    "inventory_metrics": {
      "on_hand": 150,
      "allocated": 25,
      "available": 125,
      "incoming": 50,
      "total_safety_stock": 10
    },
    "effective_price": {
      "amount": 24.99,
      "currency": "USD", 
      "type": "sale"
    },
    "review_stats": {
      "average_rating": 4.2,
      "total_reviews": 8,
      "rating_distribution": { "1": 0, "2": 0, "3": 1, "4": 3, "5": 4 }
    },
    "computed_at": "2024-01-15T10:30:00Z"
  }
}
```

### Availability Check Response
```json
{
  "data": {
    "variant_id": "variant_123",
    "sku": "SHIRT-L-BLUE",
    "requested_quantity": 5,
    "available": true,
    "reason": "in_stock",
    "message": "Sufficient stock available",
    "inventory": {
      "on_hand": 150,
      "allocated": 25,
      "available": 125,
      "incoming": 50
    },
    "checked_at": "2024-01-15T10:30:00Z"
  }
}
```

## Data Flow
1. Variants are created as children of products
2. Pricing is managed through related product-price entities
3. Inventory tracking via inventory-level entities
4. Availability calculations consider all inventory levels
5. Effective pricing determined by price hierarchy and date validity

## Integration Points
- **Product**: Parent-child relationship for product variations
- **Product Price**: Multi-currency and time-based pricing
- **Inventory Level**: Stock tracking across warehouses
- **Product Media**: Variant-specific images and videos
- **Product Review**: Variant-specific customer feedback
- **Order System**: SKU-based ordering and fulfillment
- **Barcode Scanning**: SKU lookup for warehouse operations

## Business Rules
- Each variant must have a unique SKU
- Base price and currency are required
- Active variants require valid pricing
- Stock policy determines availability behavior
- Backorderable variants can be sold when out of stock
- Price hierarchy ensures correct pricing display
- Inventory allocation prevents overselling

## Performance Considerations
- SKU lookups are optimized for barcode scanning scenarios
- Inventory calculations aggregate across multiple warehouse locations
- Price calculations consider date-based validity
- Computed metrics are calculated on-demand
- Large variant lists should use pagination and filtering
