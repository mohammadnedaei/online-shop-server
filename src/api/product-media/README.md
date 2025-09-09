# Product Media API

## Overview
The Product Media API manages images, videos, and other media assets for products and their variants. It provides comprehensive media management including upload, organization, metadata handling, and analytics.

## Purpose
- Manage product and variant images/videos
- Handle media upload and file management
- Organize media with positioning and primary designation
- Support variant-specific media assets
- Provide media analytics and metadata

## Schema Structure

### Main Fields
- `file_key` - Internal file reference key
- `url` - Media file URL
- `alt_text` - Alternative text for accessibility
- `position` - Display order/position (integer, default: 0)
- `meta` - Additional metadata (JSON)
- `focal_point` - Image focal point for cropping (JSON)
- `is_primary` - Primary media flag (boolean)

### Media Upload Field
- `media` - Strapi media field (supports images and videos)

### Relationships
- `product` - Many-to-one with product
- `variant` - Many-to-one with product-variant (optional)

## API Endpoints

### Standard CRUD Operations
- `GET /api/product-medias` - List all media with enhanced population
- `GET /api/product-medias/:id` - Get single media item
- `POST /api/product-medias` - Create new media entry
- `PUT /api/product-medias/:id` - Update media item
- `DELETE /api/product-medias/:id` - Delete media item

### Custom Endpoints

#### Product Media Management
- `GET /api/product-medias/products/:productId` - Get media for specific product
  - Query parameters:
    - `variant` - Filter by specific variant ID
    - `includeVariants` - Include variant-specific media (default: false)

- `GET /api/product-medias/variants/:variantId` - Get media for specific variant

#### Media Upload
- `POST /api/product-medias/upload` - Upload and associate media
  - Form data parameters:
    - `media` - Media file (required)
    - `productId` - Product ID (required)
    - `variantId` - Variant ID (optional)
    - `alt_text` - Alternative text
    - `position` - Display position
    - `is_primary` - Set as primary media

#### Media Organization
- `PUT /api/product-medias/positions` - Update media positions
  - Body parameters:
    - `positions` - Array of {id, position} objects

- `PUT /api/product-medias/:id/primary` - Set media as primary
  - Automatically unsets other primary media for same product/variant

#### Analytics
- `GET /api/product-medias/products/:productId/analytics` - Get media analytics
  - Returns comprehensive statistics about product media

## Features

### Enhanced Population
- Automatic population of product and variant information
- Media file metadata inclusion
- Sorted by position for proper ordering

### Media Organization
- **Position-based ordering**: Control display sequence
- **Primary media designation**: Mark hero/main images
- **Variant-specific media**: Support product variations
- **Media type detection**: Automatic image/video categorization

### File Metadata Enrichment
All media responses include computed metadata:
- `file_size` - File size in bytes
- `mime_type` - Media MIME type
- `dimensions` - Width/height for images
- `file_name` - Original filename
- `formats` - Available image formats/sizes

### Media Analytics
Comprehensive analytics including:
- Total media count by type
- File size statistics
- Media distribution by variant
- Primary media designation status

### Automatic Primary Management
- Only one primary media per product/variant combination
- Setting new primary automatically unsets previous
- Ensures consistent primary media state

## Usage Examples

### Get Product Media (Product-level only)
```
GET /api/product-medias/products/prod_123
```

### Get All Product Media (Including Variants)
```
GET /api/product-medias/products/prod_123?includeVariants=true
```

### Upload Media
```
POST /api/product-medias/upload
Content-Type: multipart/form-data

media: [file]
productId: prod_123
variantId: var_456
alt_text: "Product hero image"
position: 0
is_primary: true
```

### Update Media Positions
```
PUT /api/product-medias/positions
Content-Type: application/json

{
  "positions": [
    {"id": "media_1", "position": 0},
    {"id": "media_2", "position": 1},
    {"id": "media_3", "position": 2}
  ]
}
```

### Set Primary Media
```
PUT /api/product-medias/media_123/primary
```

## Response Examples

### Organized Media Response
```json
{
  "data": {
    "images": [
      {
        "id": "media_123",
        "alt_text": "Product hero image",
        "position": 0,
        "is_primary": true,
        "url": "/uploads/product_hero.jpg",
        "metadata": {
          "file_size": 245760,
          "mime_type": "image/jpeg",
          "dimensions": {"width": 800, "height": 600},
          "file_name": "product_hero.jpg"
        }
      }
    ],
    "videos": [],
    "primary_image": {
      "id": "media_123",
      "url": "/uploads/product_hero.jpg"
    },
    "total_count": 1
  }
}
```

### Media Analytics Response
```json
{
  "data": {
    "total_media": 8,
    "by_type": {
      "images": 6,
      "videos": 2,
      "other": 0
    },
    "by_variant": {
      "product_level": 3,
      "variant_abc": 2,
      "variant_def": 3
    },
    "total_file_size": 2048000,
    "average_file_size": 256000,
    "has_primary": true
  }
}
```

## Media Management Workflows

### Product Setup
1. Upload primary product image
2. Add additional product images
3. Set proper alt text for accessibility
4. Organize media using position ordering

### Variant Media
1. Upload variant-specific images
2. Set variant primary image
3. Maintain product-level fallback images

### Media Organization
1. Use position field to control display order
2. Set primary media for hero images
3. Update positions as needed for optimal presentation

### Media Optimization
1. Monitor file sizes via analytics
2. Optimize large files for web performance
3. Ensure proper image formats and dimensions

## Data Flow
1. Media files uploaded to Strapi media library
2. Product-media entries link files to products/variants
3. Position and primary flags control organization
4. Metadata automatically extracted and enriched
5. Analytics provide insights into media usage

## Integration Points
- **Strapi Media Library**: Core file storage and management
- **Product/Variant**: Media association and organization
- **CDN**: Media delivery optimization
- **Image Processing**: Automatic format generation
- **Frontend Display**: Position-based media carousels
- **SEO**: Alt text for search optimization

## File Management
- **Supported Types**: Images (JPEG, PNG, WebP, etc.) and Videos (MP4, WebM, etc.)
- **File Size Limits**: Configured in Strapi settings
- **Storage**: Local filesystem or cloud storage (S3, etc.)
- **Formats**: Automatic generation of multiple sizes/formats
- **Optimization**: File compression and format conversion

## Business Rules
- Only one primary media per product/variant combination
- Position ordering starts from 0
- Media can be product-level or variant-specific
- Variant media takes precedence over product media
- Alt text should be provided for accessibility
- File size monitoring prevents storage bloat

## Performance Considerations
- Media files served via CDN for optimal delivery
- Image format optimization reduces bandwidth
- Position-based sorting optimized with database indexes
- Large media collections should use pagination
- Analytics calculations cached for performance
- Batch operations supported for bulk media management

## Security Considerations
- File upload validation prevents malicious files
- Media access controls via Strapi permissions
- Image processing prevents executable file uploads
- File size limits prevent storage abuse
- URL validation ensures legitimate file access
