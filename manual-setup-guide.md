# Manual Setup Guide for Product Data

## 🚀 Quick Start (Alternative to Seed Script)

If the seed script is hanging, you can manually set up the data through the Strapi admin panel:

### 1. Start Strapi Development Server
```bash
npm run develop
```

### 2. Access Admin Panel
- Open: `http://localhost:1337/admin`
- Create your admin account if it's the first run

### 3. Verify Content Types
Check that all product content types are loaded:
- ✅ Products
- ✅ Product Variants  
- ✅ Product Categories
- ✅ Product Reviews
- ✅ Product Questions
- ✅ Inventory Levels
- ✅ Product Prices
- ✅ Product Media
- ✅ Attribute Definitions
- ✅ Product Attribute Values
- ✅ Product Bundles
- ✅ Product Relations
- ✅ Product Downloads
- ✅ External Listings

### 4. Create Sample Data (Manual Method)

#### A. Create Product Categories
1. Go to "Product Categories" in Content Manager
2. Create categories:
   - **Electronics** (parent)
     - **Smartphones** (child of Electronics)
     - **Laptops** (child of Electronics)
   - **Clothing** (parent)
     - **T-Shirts** (child of Clothing)
   - **Books** (parent)

#### B. Create Attribute Definitions
1. Go to "Attribute Definitions"
2. Create these attributes:
   - **Color**: type="select", options=["Red","Blue","Green","Black","White"]
   - **Size**: type="select", options=["XS","S","M","L","XL","XXL"]
   - **Storage**: type="select", options=["64GB","128GB","256GB","512GB","1TB"]
   - **RAM**: type="select", options=["4GB","8GB","16GB","32GB"]

#### C. Create Sample Products
1. Go to "Products" in Content Manager
2. Create products like:

**iPhone 15 Pro:**
- Title: "iPhone 15 Pro"
- Slug: "iphone-15-pro"
- Short Description: "Latest iPhone with advanced camera system"
- Status: "active"
- Brand: "Apple"
- Categories: Select "Electronics > Smartphones"
- Publish the entry

**MacBook Pro 14":**
- Title: "MacBook Pro 14""
- Slug: "macbook-pro-14"
- Short Description: "Powerful laptop with M3 chip"
- Status: "active"
- Brand: "Apple"
- Categories: Select "Electronics > Laptops"
- Publish the entry

#### D. Create Product Variants
1. Go to "Product Variants"
2. For each product, create variants:

**iPhone 15 Pro Variants:**
- SKU: "IPHONE15PRO-128-NAT"
- Price: 999.00
- Currency: "USD"
- Product: Select "iPhone 15 Pro"
- Attributes: {"color": "Natural Titanium", "storage": "128GB"}

#### E. Create Inventory Levels
1. Go to "Inventory Levels"
2. For each variant:
- On Hand: 50
- Allocated: 5
- Safety Stock: 10
- Variant: Select the corresponding variant

### 5. Set Public Permissions
1. Go to Settings > Roles & Permissions > Public
2. Enable these permissions:
   - **Product**: find, findOne
   - **Product-variant**: find, findOne
   - **Product-category**: find, findOne
   - **Product-review**: find, findOne, create
   - **Product-question**: find, findOne, create
   - **Inventory-level**: find
   - **Product-price**: find, findOne
   - **Attribute-definition**: find, findOne

## 🔧 Testing the APIs

After manual setup, test the APIs:

```bash
# Get all products
curl http://localhost:1337/api/products

# Get product with details
curl http://localhost:1337/api/products/1?populate=*

# Get categories
curl http://localhost:1337/api/product-categories
```

## 📦 Simplified Seed Script

If you want to try the seed script again later, here's a minimal version:

```typescript
// scripts/simple_seed.ts
async function simpleSeed() {
  const { createStrapi, compileStrapi } = require('@strapi/strapi');
  
  const appContext = await compileStrapi();
  const app = await createStrapi(appContext).load();
  
  // Create one simple product
  await app.documents('api::product.product').create({
    data: {
      title: 'Test Product',
      slug: 'test-product',
      status: 'active',
      publishedAt: new Date()
    }
  });
  
  console.log('✅ Simple seed completed');
  await app.destroy();
}

simpleSeed().catch(console.error);
```

Run with: `npx tsx ./scripts/simple_seed.ts`

## 🎯 Next Steps

1. Start with manual data creation in admin panel
2. Verify all APIs work correctly
3. Build your frontend integration
4. Once stable, you can always import bulk data via CSV or API

The system is ready for development - the schema conflicts are resolved!
