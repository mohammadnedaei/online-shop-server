# Product API

## Overview
The Product API is the core API for managing product master data in the online shop system. It handles the main product information, relationships, and provides comprehensive endpoints for product management and retrieval.

## Purpose
- Manage product master data (title, description, brand, etc.)
- Handle product relationships and categorization
- Provide search and filtering capabilities
- Aggregate data from related entities (variants, reviews, media)
- Support inventory management integration

## Schema Structure

### Main Fields
- `title` - Product title/name (required)
- `slug` - URL-friendly identifier (auto-generated from title)
- `short_description` - Brief product description (max 255 chars)
- `long_description` - Detailed product description (rich text)
- `highlights` - Product highlights (JSON array)
- `status` - Product status: draft, active, inactive, archived
- `visibility` - Visibility settings (JSON)
- `is_virtual` - Boolean for virtual/digital products
- `brand` - Product brand name
- `tags` - Product tags (JSON array)
- `seo` - SEO metadata (JSON)
- `external_ids` - External system IDs (JSON)
- `attributes_schema` - Product attribute schema (JSON)
- `metadata` - Additional metadata (JSON)
- `revision` - Product revision number
- `score_metrics` - Product scoring/ranking metrics (JSON)

### Relationships
- `variants` - One-to-many with product-variant
- `media` - One-to-many with product-media
- `reviews` - One-to-many with product-review
- `questions` - One-to-many with product-question
- `attribute_values` - One-to-many with product-attribute-value
- `bundle_components` - One-to-many with product-bundle
- `relations_from/to` - One-to-many with product-relation
- `external_listings` - One-to-many with external-listing
- `categories` - Many-to-many with product-category

### Components
- `specifications` - Product specifications (repeatable)
- `shipping_info` - Shipping information

## API Endpoints

### Standard CRUD Operations
- `GET /api/products` - List all products with enhanced population
- `GET /api/products/:id` - Get single product with full details
- `POST /api/products` - Create new product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Custom Endpoints

#### Search & Discovery
- `GET /api/products/search` - Advanced product search
  - Query parameters:
    - `query` - Search text (required)
    - `category` - Filter by category slug
    - `priceMin/priceMax` - Price range filter
    - `rating` - Minimum rating filter
    - `inStock` - Stock availability filter
    - `brand` - Brand filter
    - `sortBy` - Sort options: relevance, price_asc, price_desc, rating, newest, title
    - `page/pageSize` - Pagination

#### Product Details
- `GET /api/products/:id/details` - Get product with comprehensive details
  - Includes all relationships with full population
  - Computed metrics and aggregations

#### Reviews & Q&A
- `GET /api/products/:id/reviews` - Get product reviews
  - Query parameters:
    - `page/pageSize` - Pagination
    - `sortBy` - Sort options: newest, rating_high, rating_low, helpful

- `GET /api/products/:id/questions` - Get product Q&A
  - Query parameters:
    - `page/pageSize` - Pagination

#### Relationships
- `GET /api/products/:id/related` - Get related products
  - Query parameters:
    - `limit` - Number of related products to return

#### Inventory & Availability
- `GET /api/products/:id/availability` - Get product availability
  - Returns overall availability and stock metrics

- `GET /api/products/:id/variants-with-stock` - Get variants with stock info
  - Returns all variants with inventory calculations

#### Inventory Management
- `POST /api/products/variants/:variantId/reserve` - Reserve inventory
  - Body parameters:
    - `quantity` - Quantity to reserve (required)
    - `orderId` - Optional order ID for tracking

## Features

### Enhanced Population
- Automatic population of related data with smart filtering
- Only active/approved content shown by default
- Optimized queries with sorting and limits

### Computed Metrics
All product responses include computed fields:
- `review_stats` - Average rating, total reviews, rating distribution
- `availability` - Stock availability and totals
- `price_range` - Min/max price range from variants
- `computed_at` - Timestamp of computation

### Search Capabilities
- Full-text search across title, descriptions, tags, and brand
- Advanced filtering by category, price, rating, stock status
- Multiple sorting options
- Pagination support

### Error Handling
- Comprehensive error catching and meaningful error messages
- Proper HTTP status codes
- Validation of required parameters

## Usage Examples

### Basic Product Listing
```
GET /api/products?populate=variants.prices,media,categories
```

### Product Search
```
GET /api/products/search?query=coffee&category=beverages&priceMin=10&priceMax=50&sortBy=rating
```

### Product Details
```
GET /api/products/abc123/details
```

### Check Availability
```
GET /api/products/abc123/availability
```

### Reserve Inventory
```
POST /api/products/variants/def456/reserve
Content-Type: application/json

{
  "quantity": 2,
  "orderId": "order_789"
}
```

## Data Flow
1. Product master data is managed through standard CRUD operations
2. Related data (variants, media, reviews) is automatically populated in responses
3. Computed metrics are calculated on-demand for each request
4. Search functionality provides flexible product discovery
5. Inventory operations integrate with variant and inventory-level APIs

## Integration Points
- **Product Variants**: Core relationship for SKU-level data
- **Product Media**: Image and video management
- **Product Reviews**: Customer feedback and ratings
- **Product Categories**: Organization and navigation
- **Inventory System**: Stock tracking and availability
- **Search Engine**: Full-text search capabilities
- **External Systems**: Integration via external_ids and listings

## Performance Considerations
- Computed metrics are calculated on-demand (consider caching for high-traffic)
- Search operations may benefit from external search service integration
- Large product catalogs should use pagination
- Media population is optimized with position sorting and limits
