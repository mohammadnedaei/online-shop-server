# Product Management System

This Strapi application has been extended with comprehensive e-commerce product functionality based on the requirements in `prompt.md`. Below is a guide to understanding and using the new product features.

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Seed Product Data
Run the product seeding script to populate your database with sample products, categories, and related data:

```bash
npm run seed:products
```

This will create:
- Product categories (Electronics, Clothing, Books, etc.)
- Sample products (iPhone 15 Pro, MacBook Pro, T-Shirts, eBooks)
- Product variants with different attributes (colors, sizes, storage)
- Inventory levels and pricing
- Product reviews and sample data

### 3. Start the Application
```bash
npm run develop
```

## 📦 Product System Overview

### Core Entities

#### 1. **Products** (`/api/products`)
- Master product data with title, description, brand, tags
- SEO information and metadata
- Support for both physical and digital products
- Rich content with highlights and detailed descriptions

#### 2. **Product Variants** (`/api/product-variants`)
- SKU-level product data
- Individual pricing, weight, and dimensions
- Attribute-specific variations (color, size, storage, etc.)
- Stock policies and inventory tracking

#### 3. **Product Categories** (`/api/product-categories`)
- Hierarchical category structure
- SEO-friendly slugs and descriptions
- Category-specific metadata

#### 4. **Inventory Management** (`/api/inventory-levels`)
- Real-time stock tracking
- Multiple warehouse support
- Safety stock and allocation management
- Reconciliation tracking

#### 5. **Pricing System** (`/api/product-prices`)
- Multiple price types (base, sale, promo, channel overrides)
- Time-based pricing with start/end dates
- Multi-currency support

#### 6. **Product Media** (`/api/product-media`)
- Image and video management
- Primary image designation
- Alt text and focal point support
- Position-based ordering

#### 7. **Reviews & Q&A**
- Product reviews with ratings (`/api/product-reviews`)
- Product questions and answers (`/api/product-questions`)
- Moderation workflow with approval status
- Nested replies support

#### 8. **Attributes System**
- Flexible attribute definitions (`/api/attribute-definitions`)
- Product-specific attribute values (`/api/product-attribute-values`)
- Support for various attribute types (select, multi-select, string, number, etc.)
- Searchable and facetable attributes

#### 9. **Product Relations** (`/api/product-relations`)
- Cross-sell, upsell, and similar product relationships
- Configurable relation strength
- Position-based ordering

#### 10. **Digital Products** (`/api/product-downloads`)
- Digital file management for virtual products
- Download limits and expiration
- License template support

#### 11. **External Listings** (`/api/external-listings`)
- Marketplace integration support (Amazon, eBay, etc.)
- Sync status tracking
- Error handling and reconciliation

## 🛠 API Endpoints

### Product Operations

#### Basic CRUD
```http
GET    /api/products              # List products
GET    /api/products/:id          # Get single product
POST   /api/products              # Create product
PUT    /api/products/:id          # Update product
DELETE /api/products/:id          # Delete product
```

#### Enhanced Product Endpoints
```http
GET    /api/products/:id/details            # Get product with full details
GET    /api/products/search?query=...       # Search products
GET    /api/products/:id/availability       # Check product availability
GET    /api/products/:id/variants-with-stock # Get variants with stock info
POST   /api/products/variants/:id/reserve   # Reserve inventory
```

#### Product Categories
```http
GET    /api/product-categories     # List categories
GET    /api/product-categories/:id # Get category with products
```

#### Reviews and Q&A
```http
GET    /api/product-reviews        # List reviews
POST   /api/product-reviews        # Create review
PUT    /api/product-reviews/:id/approve # Approve review
PUT    /api/product-reviews/:id/reject  # Reject review

GET    /api/product-questions      # List questions
POST   /api/product-questions      # Create question
```

## 🎛 Admin Panel Features

The Strapi admin panel provides full management capabilities for:

1. **Product Management**
   - Rich content editing with dynamic zones
   - Media management with drag-drop upload
   - SEO optimization fields
   - Product variant management

2. **Inventory Control**
   - Real-time stock levels
   - Warehouse management
   - Stock allocation tracking

3. **Content Moderation**
   - Review approval workflow
   - Q&A management
   - Content flagging system

4. **Attribute Management**
   - Dynamic attribute creation
   - Facet configuration
   - Search optimization

## 🔧 Configuration

### Environment Variables
The system uses the existing database configuration. Make sure your PostgreSQL database is properly configured in your environment variables.

### Permissions
The seed script automatically sets up public read permissions for:
- Products and variants
- Categories
- Reviews (read/create)
- Questions (read/create)
- Attributes and specifications

For production, review and adjust permissions as needed.

## 📊 Sample Data

The seeding script creates:

### Products
1. **iPhone 15 Pro** - Premium smartphone with variants (Natural Titanium 128GB, Blue Titanium 256GB)
2. **MacBook Pro 14"** - Professional laptop with different RAM/storage configurations
3. **Premium Cotton T-Shirt** - Clothing item with multiple colors and sizes
4. **JavaScript Complete Guide** - Digital eBook product

### Categories
- Electronics (with Smartphones and Laptops subcategories)
- Clothing (with T-Shirts subcategory)
- Books

### Features Demonstrated
- Physical and digital products
- Multi-variant products (color, size, storage options)
- Inventory tracking
- Product relationships
- Reviews and ratings
- Hierarchical categories

## 🚀 Extending the System

### Adding New Product Types
1. Create new attribute definitions in the admin panel
2. Configure product variants with appropriate attributes
3. Set up inventory policies (tracked vs. untracked)
4. Configure shipping information for physical products

### Custom Product Workflows
The system is designed to be extended with:
- Custom pricing rules
- Advanced inventory reservations
- Multi-warehouse management
- Integration with external systems
- Custom product approval workflows

### Search and Filtering
Products can be filtered and searched by:
- Title and description content
- Tags and categories
- Product attributes
- Price ranges
- Stock availability
- Brand information

## 🔍 Best Practices

1. **Product Data Quality**
   - Use descriptive titles and SEO-friendly slugs
   - Add comprehensive product descriptions
   - Include high-quality images with proper alt text
   - Set appropriate product tags for discoverability

2. **Inventory Management**
   - Set safety stock levels for popular items
   - Regular inventory reconciliation
   - Monitor allocation vs. available stock

3. **Performance**
   - Use appropriate pagination for large product catalogs
   - Implement caching for frequently accessed data
   - Optimize images for web delivery

4. **SEO Optimization**
   - Complete SEO metadata for all products
   - Use structured product data
   - Implement canonical URLs
   - Optimize product descriptions for search

## 🎯 Next Steps

After setting up the basic product system, consider:

1. **Frontend Integration** - Build a storefront using the provided APIs
2. **Payment Integration** - Add checkout and payment processing
3. **Order Management** - Extend with order processing capabilities
4. **Advanced Features** - Implement wishlist, comparison, recommendations
5. **Analytics** - Add product performance tracking
6. **Multi-language** - Implement internationalization for global markets

## 📝 API Documentation

For detailed API documentation, start the development server and visit:
- Admin panel: `http://localhost:1337/admin`
- API documentation: Available through the admin panel

The system provides comprehensive REST APIs with filtering, sorting, pagination, and population controls for efficient data retrieval and management.
