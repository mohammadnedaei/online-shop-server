# Product Category API

## Overview
The Product Category API manages hierarchical product categorization, enabling organized product browsing, navigation, and catalog management. It supports multi-level category trees with comprehensive category analytics and product associations.

## Purpose
- Organize products into hierarchical categories
- Support category-based navigation and browsing
- Manage category metadata and SEO information
- Provide category analytics and statistics
- Enable category-based product filtering and search

## Schema Structure

### Main Fields
- `name` - Category name (required)
- `slug` - URL-friendly identifier (auto-generated from name)
- `description` - Category description (rich text)
- `image` - Category image/banner
- `position` - Display order within parent (integer, default: 0)
- `is_active` - Category active status (boolean, default: true)
- `seo` - SEO metadata (JSON)
- `metadata` - Additional category metadata (JSON)

### Hierarchical Relationships
- `parent` - Many-to-one with product-category (parent category)
- `children` - One-to-many with product-category (subcategories)
- `products` - Many-to-many with product

### SEO Fields
The `seo` JSON field typically contains:
- `meta_title` - Page title for SEO
- `meta_description` - Meta description
- `keywords` - SEO keywords
- `canonical_url` - Canonical URL

## API Endpoints

### Standard CRUD Operations
- `GET /api/product-categories` - List categories with enhanced population
- `GET /api/product-categories/:id` - Get single category
- `POST /api/product-categories` - Create new category
- `PUT /api/product-categories/:id` - Update category
- `DELETE /api/product-categories/:id` - Delete category

### Hierarchy Management
- `GET /api/product-categories/tree` - Get complete category tree
  - Query parameters:
    - `maxDepth` - Maximum tree depth (default: 3)

### Category Browse & Search
- `GET /api/product-categories/:id/products` - Get category with products
  - Query parameters:
    - `page/pageSize` - Pagination (default: 1/20)
    - `sortBy` - Sort options: position, price_asc, price_desc, newest, title
    - `includeSubcategories` - Include products from subcategories (default: false)

### Analytics & Statistics
- `GET /api/product-categories/:id/stats` - Get category statistics
  - Query parameters:
    - `includeSubcategories` - Include subcategory data (default: false)

### Category Organization
- `PUT /api/product-categories/positions` - Update category positions
  - Body parameters:
    - `positions` - Array of {id, position} objects

## Features

### Enhanced Population
- Automatic population of parent/child relationships
- Active category filtering by default
- Product preview with media
- Position-based sorting

### Hierarchical Structure
- **Multi-level categories**: Support unlimited nesting depth
- **Parent-child relationships**: Navigate up and down the tree
- **Tree building**: Automatic hierarchy construction
- **Depth limiting**: Control tree complexity

### Category Metrics
All category responses include computed metrics:
- `product_count` - Number of active products in category
- `subcategory_count` - Number of active subcategories
- `computed_at` - Timestamp of computation

### Category Statistics
Comprehensive analytics including:
- Total products and variants
- Price range analysis
- Average ratings
- Stock status distribution
- Review statistics

### Position Management
- **Display ordering**: Control category sequence
- **Batch updates**: Update multiple positions at once
- **Hierarchical positioning**: Position within parent context

## Usage Examples

### Get Category Tree
```
GET /api/product-categories/tree?maxDepth=2
```

### Browse Category with Products
```
GET /api/product-categories/cat_123/products?page=1&pageSize=20&sortBy=price_asc&includeSubcategories=true
```

### Get Category Statistics
```
GET /api/product-categories/cat_123/stats?includeSubcategories=true
```

### Update Category Positions
```
PUT /api/product-categories/positions
Content-Type: application/json

{
  "positions": [
    {"id": "cat_1", "position": 0},
    {"id": "cat_2", "position": 1},
    {"id": "cat_3", "position": 2}
  ]
}
```

## Response Examples

### Category Tree Response
```json
{
  "data": [
    {
      "id": "cat_electronics",
      "name": "Electronics",
      "slug": "electronics",
      "position": 0,
      "is_active": true,
      "metrics": {
        "product_count": 45,
        "subcategory_count": 3
      },
      "children": [
        {
          "id": "cat_smartphones",
          "name": "Smartphones",
          "slug": "smartphones",
          "position": 0,
          "metrics": {
            "product_count": 15,
            "subcategory_count": 0
          },
          "children": []
        }
      ]
    }
  ]
}
```

### Category with Products Response
```json
{
  "data": {
    "category": {
      "id": "cat_smartphones",
      "name": "Smartphones",
      "description": "Latest smartphones and mobile devices",
      "image": {
        "url": "/uploads/smartphones_banner.jpg"
      },
      "metrics": {
        "product_count": 15,
        "subcategory_count": 0
      }
    },
    "products": [
      {
        "id": "prod_iphone",
        "title": "iPhone 15 Pro",
        "media": [
          {
            "url": "/uploads/iphone_hero.jpg"
          }
        ],
        "variants": [
          {
            "price": 999.99,
            "currency": "USD"
          }
        ]
      }
    ],
    "pagination": {
      "page": 1,
      "pageSize": 20,
      "total": 15
    }
  }
}
```

### Category Statistics Response
```json
{
  "data": {
    "total_products": 45,
    "total_variants": 127,
    "price_range": {
      "min": 29.99,
      "max": 1299.99,
      "currency": "USD"
    },
    "average_rating": 4.2,
    "total_reviews": 234,
    "in_stock_products": 41,
    "out_of_stock_products": 4,
    "calculated_at": "2024-01-15T10:30:00Z"
  }
}
```

## Category Management Workflows

### Creating Category Structure
1. Create top-level categories
2. Add subcategories with parent relationships
3. Set proper positioning for display order
4. Configure SEO metadata

### Product Organization
1. Assign products to appropriate categories
2. Use subcategories for specific product types
3. Enable cross-category assignments when needed

### Category Navigation
1. Build category tree for navigation menus
2. Use category slugs for SEO-friendly URLs
3. Implement breadcrumb navigation

### Performance Optimization
1. Monitor category statistics
2. Balance category distribution
3. Optimize category tree depth

## Data Flow
1. Categories organized in hierarchical structure
2. Products assigned to categories via many-to-many relationship
3. Category metrics calculated on-demand
4. Tree structure built dynamically from parent-child relationships
5. Statistics aggregated from related products

## Integration Points
- **Product Management**: Category assignment and filtering
- **Navigation Systems**: Menu generation and breadcrumbs
- **Search & Filtering**: Category-based product discovery
- **SEO Systems**: Category page optimization
- **Analytics**: Category performance tracking
- **Content Management**: Category descriptions and images

## Hierarchy Management
- **Unlimited Depth**: Support complex category structures
- **Circular Reference Prevention**: Ensure valid tree structure
- **Orphan Handling**: Manage categories without parents
- **Bulk Operations**: Efficient category tree modifications

## SEO Considerations
- **Slug Generation**: Automatic URL-friendly identifiers
- **Meta Information**: Comprehensive SEO metadata
- **Canonical URLs**: Prevent duplicate content issues
- **Structured Data**: Category information for search engines

## Business Rules
- Category names must be unique within the same parent
- Slug uniqueness enforced globally
- Inactive categories hidden from public navigation
- Category deletion requires empty category (no products)
- Position ordering starts from 0
- Tree depth should be limited for usability

## Performance Considerations
- Category tree cached for navigation performance
- Statistics calculated on-demand (consider caching for high-traffic)
- Product queries filtered by active status
- Large category trees should limit depth
- Position updates optimized with batch operations
- Category metrics computed efficiently with aggregation queries

## Navigation Best Practices
- Keep category tree depth reasonable (3-4 levels max)
- Use descriptive category names
- Maintain logical product groupings
- Regular category performance analysis
- Optimize category images for web performance
