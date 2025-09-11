// Type for Strapi instance
type Strapi = any;

interface SampleProduct {
  title: string;
  slug: string;
  short_description: string;
  long_description: string;
  highlights: string[];
  status: string;
  is_virtual: boolean;
  brand: string;
  tags: string[];
  seo: {
    title: string;
    description: string;
    keywords: string[];
  };
  variants: SampleVariant[];
  categories: string[];
}

interface SampleVariant {
  sku: string;
  barcode?: string;
  attributes: Record<string, any>;
  price: number;
  currency: string;
  list_price?: number;
  weight?: number;
  dimensions?: {
    width: number;
    height: number;
    length: number;
  };
  is_active: boolean;
  stock_policy: string;
  inventory: {
    on_hand: number;
    allocated: number;
    safety_stock: number;
  };
}

// Sample product categories
const sampleCategories = [
  {
    name: 'Electronics',
    slug: 'electronics',
    description: 'Electronic devices and gadgets',
    is_active: true,
    position: 1
  },
  {
    name: 'Smartphones',
    slug: 'smartphones',
    description: 'Mobile phones and accessories',
    is_active: true,
    position: 1,
    parent_slug: 'electronics'
  },
  {
    name: 'Laptops',
    slug: 'laptops',
    description: 'Portable computers and accessories',
    is_active: true,
    position: 2,
    parent_slug: 'electronics'
  },
  {
    name: 'Clothing',
    slug: 'clothing',
    description: 'Fashion and apparel',
    is_active: true,
    position: 2
  },
  {
    name: 'T-Shirts',
    slug: 't-shirts',
    description: 'Casual t-shirts and tops',
    is_active: true,
    position: 1,
    parent_slug: 'clothing'
  },
  {
    name: 'Books',
    slug: 'books',
    description: 'Physical and digital books',
    is_active: true,
    position: 3
  }
];

// Sample attribute definitions
const sampleAttributes = [
  {
    name: 'color',
    display_name: 'Color',
    type: 'select',
    options: {
      choices: ['Red', 'Blue', 'Green', 'Black', 'White', 'Yellow', 'Purple']
    },
    searchable: true,
    facetable: true,
    position: 1
  },
  {
    name: 'size',
    display_name: 'Size',
    type: 'select',
    options: {
      choices: ['XS', 'S', 'M', 'L', 'XL', 'XXL']
    },
    searchable: true,
    facetable: true,
    position: 2
  },
  {
    name: 'material',
    display_name: 'Material',
    type: 'string',
    searchable: true,
    facetable: false,
    position: 3
  },
  {
    name: 'storage',
    display_name: 'Storage Capacity',
    type: 'select',
    options: {
      choices: ['64GB', '128GB', '256GB', '512GB', '1TB']
    },
    searchable: true,
    facetable: true,
    position: 4
  },
  {
    name: 'ram',
    display_name: 'RAM',
    type: 'select',
    options: {
      choices: ['4GB', '8GB', '16GB', '32GB', '64GB']
    },
    searchable: true,
    facetable: true,
    position: 5
  }
];

// Sample products
const sampleProducts: SampleProduct[] = [
  {
    title: 'iPhone 15 Pro',
    slug: 'iphone-15-pro',
    short_description: 'Latest iPhone with advanced camera system and titanium design',
    long_description: `
      <h2>iPhone 15 Pro</h2>
      <p>The iPhone 15 Pro is a premium smartphone featuring:</p>
      <ul>
        <li>Titanium design for durability and lightweight feel</li>
        <li>Advanced camera system with 48MP main camera</li>
        <li>A17 Pro chip for exceptional performance</li>
        <li>USB-C connectivity</li>
        <li>Available in multiple storage options</li>
      </ul>
    `,
    highlights: [
      'Titanium Design',
      'A17 Pro Chip',
      '48MP Camera System',
      'USB-C',
      'All-Day Battery Life'
    ],
    status: 'active',
    is_virtual: false,
    brand: 'Apple',
    tags: ['smartphone', 'iphone', 'apple', 'premium', 'flagship'],
    seo: {
      title: 'iPhone 15 Pro - Latest Apple Smartphone',
      description: 'Buy the latest iPhone 15 Pro with titanium design, advanced camera system, and A17 Pro chip. Available in multiple colors and storage options.',
      keywords: ['iphone', 'apple', 'smartphone', 'titanium', 'camera']
    },
    categories: ['electronics', 'smartphones'],
    variants: [
      {
        sku: 'IPHONE15PRO-128-NAT',
        barcode: '123456789012',
        attributes: {
          color: 'Natural Titanium',
          storage: '128GB'
        },
        price: 999.00,
        currency: 'USD',
        list_price: 1099.00,
        weight: 0.187,
        dimensions: {
          width: 70.6,
          height: 146.6,
          length: 8.25
        },
        is_active: true,
        stock_policy: 'track',
        inventory: {
          on_hand: 50,
          allocated: 5,
          safety_stock: 10
        }
      },
      {
        sku: 'IPHONE15PRO-256-BLU',
        barcode: '123456789013',
        attributes: {
          color: 'Blue Titanium',
          storage: '256GB'
        },
        price: 1199.00,
        currency: 'USD',
        list_price: 1299.00,
        weight: 0.187,
        dimensions: {
          width: 70.6,
          height: 146.6,
          length: 8.25
        },
        is_active: true,
        stock_policy: 'track',
        inventory: {
          on_hand: 30,
          allocated: 2,
          safety_stock: 5
        }
      }
    ]
  },
  {
    title: 'MacBook Pro 14"',
    slug: 'macbook-pro-14',
    short_description: 'Powerful laptop with M3 chip and stunning Liquid Retina XDR display',
    long_description: `
      <h2>MacBook Pro 14"</h2>
      <p>The MacBook Pro 14" delivers professional-grade performance:</p>
      <ul>
        <li>M3 chip for incredible speed and efficiency</li>
        <li>14.2" Liquid Retina XDR display</li>
        <li>Up to 22 hours battery life</li>
        <li>Advanced thermal design</li>
        <li>Multiple ports including Thunderbolt 4</li>
      </ul>
    `,
    highlights: [
      'M3 Chip',
      'Liquid Retina XDR Display',
      '22-Hour Battery',
      'Multiple Ports',
      'Professional Performance'
    ],
    status: 'active',
    is_virtual: false,
    brand: 'Apple',
    tags: ['laptop', 'macbook', 'apple', 'professional', 'm3'],
    seo: {
      title: 'MacBook Pro 14" - Professional Laptop with M3 Chip',
      description: 'Experience professional performance with the MacBook Pro 14" featuring M3 chip, Liquid Retina XDR display, and all-day battery life.',
      keywords: ['macbook', 'laptop', 'apple', 'm3', 'professional']
    },
    categories: ['electronics', 'laptops'],
    variants: [
      {
        sku: 'MBP14-M3-8-512-SG',
        barcode: '123456789014',
        attributes: {
          color: 'Space Gray',
          ram: '8GB',
          storage: '512GB'
        },
        price: 1999.00,
        currency: 'USD',
        list_price: 2199.00,
        weight: 1.55,
        dimensions: {
          width: 221.2,
          height: 312.6,
          length: 15.5
        },
        is_active: true,
        stock_policy: 'track',
        inventory: {
          on_hand: 25,
          allocated: 3,
          safety_stock: 8
        }
      },
      {
        sku: 'MBP14-M3-16-1TB-SIL',
        barcode: '123456789015',
        attributes: {
          color: 'Silver',
          ram: '16GB',
          storage: '1TB'
        },
        price: 2499.00,
        currency: 'USD',
        list_price: 2699.00,
        weight: 1.55,
        dimensions: {
          width: 221.2,
          height: 312.6,
          length: 15.5
        },
        is_active: true,
        stock_policy: 'track',
        inventory: {
          on_hand: 15,
          allocated: 1,
          safety_stock: 5
        }
      }
    ]
  },
  {
    title: 'Premium Cotton T-Shirt',
    slug: 'premium-cotton-tshirt',
    short_description: 'Comfortable and stylish cotton t-shirt for everyday wear',
    long_description: `
      <h2>Premium Cotton T-Shirt</h2>
      <p>Made from 100% organic cotton, this t-shirt offers:</p>
      <ul>
        <li>Soft and breathable fabric</li>
        <li>Pre-shrunk for perfect fit</li>
        <li>Reinforced seams for durability</li>
        <li>Available in multiple colors and sizes</li>
        <li>Sustainable and eco-friendly</li>
      </ul>
    `,
    highlights: [
      '100% Organic Cotton',
      'Pre-shrunk',
      'Reinforced Seams',
      'Eco-friendly',
      'Comfortable Fit'
    ],
    status: 'active',
    is_virtual: false,
    brand: 'EcoWear',
    tags: ['t-shirt', 'cotton', 'organic', 'casual', 'eco-friendly'],
    seo: {
      title: 'Premium Cotton T-Shirt - Organic and Comfortable',
      description: 'Shop our premium cotton t-shirt made from 100% organic cotton. Soft, durable, and eco-friendly. Available in multiple colors and sizes.',
      keywords: ['t-shirt', 'cotton', 'organic', 'clothing', 'eco-friendly']
    },
    categories: ['clothing', 't-shirts'],
    variants: [
      {
        sku: 'TSHIRT-COT-S-BLK',
        barcode: '123456789016',
        attributes: {
          color: 'Black',
          size: 'S',
          material: '100% Organic Cotton'
        },
        price: 29.99,
        currency: 'USD',
        list_price: 39.99,
        weight: 0.15,
        dimensions: {
          width: 25,
          height: 30,
          length: 2
        },
        is_active: true,
        stock_policy: 'track',
        inventory: {
          on_hand: 100,
          allocated: 10,
          safety_stock: 20
        }
      },
      {
        sku: 'TSHIRT-COT-M-WHT',
        barcode: '123456789017',
        attributes: {
          color: 'White',
          size: 'M',
          material: '100% Organic Cotton'
        },
        price: 29.99,
        currency: 'USD',
        list_price: 39.99,
        weight: 0.15,
        dimensions: {
          width: 27,
          height: 32,
          length: 2
        },
        is_active: true,
        stock_policy: 'track',
        inventory: {
          on_hand: 150,
          allocated: 15,
          safety_stock: 30
        }
      },
      {
        sku: 'TSHIRT-COT-L-BLU',
        barcode: '123456789018',
        attributes: {
          color: 'Blue',
          size: 'L',
          material: '100% Organic Cotton'
        },
        price: 29.99,
        currency: 'USD',
        list_price: 39.99,
        weight: 0.15,
        dimensions: {
          width: 29,
          height: 34,
          length: 2
        },
        is_active: true,
        stock_policy: 'track',
        inventory: {
          on_hand: 80,
          allocated: 8,
          safety_stock: 15
        }
      }
    ]
  },
  {
    title: 'JavaScript: The Complete Guide (eBook)',
    slug: 'javascript-complete-guide-ebook',
    short_description: 'Comprehensive digital guide to modern JavaScript development',
    long_description: `
      <h2>JavaScript: The Complete Guide</h2>
      <p>Master JavaScript with this comprehensive digital guide covering:</p>
      <ul>
        <li>ES6+ features and modern syntax</li>
        <li>Async programming and Promises</li>
        <li>DOM manipulation and events</li>
        <li>Popular frameworks and libraries</li>
        <li>Best practices and design patterns</li>
        <li>Over 500 pages of content</li>
        <li>Code examples and exercises</li>
      </ul>
    `,
    highlights: [
      'Modern JavaScript',
      'ES6+ Features',
      'Practical Examples',
      '500+ Pages',
      'Instant Download',
      'Regular Updates'
    ],
    status: 'active',
    is_virtual: true,
    brand: 'TechBooks',
    tags: ['ebook', 'javascript', 'programming', 'web-development', 'digital'],
    seo: {
      title: 'JavaScript Complete Guide eBook - Master Modern JS',
      description: 'Download the complete JavaScript guide eBook. Learn ES6+, async programming, DOM manipulation, and modern web development practices.',
      keywords: ['javascript', 'ebook', 'programming', 'web-development', 'es6']
    },
    categories: ['books'],
    variants: [
      {
        sku: 'EBOOK-JS-GUIDE-PDF',
        attributes: {
          format: 'PDF',
          pages: '512',
          language: 'English'
        },
        price: 39.99,
        currency: 'USD',
        list_price: 59.99,
        is_active: true,
        stock_policy: 'no_track',
        inventory: {
          on_hand: 9999,
          allocated: 0,
          safety_stock: 0
        }
      }
    ]
  }
];

// Sample reviews
const sampleReviews = [
  {
    rating: 5,
    title: 'Amazing phone!',
    body: 'The iPhone 15 Pro exceeded my expectations. The camera quality is incredible and the titanium design feels premium.',
    status: 'approved',
    author_name: 'John Smith',
    author_email: 'john@example.com',
    verified_purchase: true,
    product_slug: 'iphone-15-pro'
  },
  {
    rating: 4,
    title: 'Great laptop for work',
    body: 'The MacBook Pro 14" is perfect for my development work. Fast, reliable, and the display is gorgeous.',
    status: 'approved',
    author_name: 'Sarah Johnson',
    author_email: 'sarah@example.com',
    verified_purchase: true,
    product_slug: 'macbook-pro-14'
  },
  {
    rating: 5,
    title: 'Comfortable and well-made',
    body: 'This t-shirt is incredibly soft and comfortable. The fit is perfect and the quality is excellent.',
    status: 'approved',
    author_name: 'Mike Davis',
    author_email: 'mike@example.com',
    verified_purchase: true,
    product_slug: 'premium-cotton-tshirt'
  }
];

async function seedProductData(strapi: Strapi) {
  console.log('Starting product data seeding...');

  try {
    // 1. Create attribute definitions
    console.log('Creating attribute definitions...');
    const createdAttributes = new Map();
    for (const attr of sampleAttributes) {
      const created = await strapi.documents('api::attribute-definition.attribute-definition').create({
        data: attr
      });
      createdAttributes.set(attr.name, created);
      console.log(`Created attribute: ${attr.name}`);
    }

    // 2. Create product categories
    console.log('Creating product categories...');
    const createdCategories = new Map();
    
    // First create parent categories
    for (const category of sampleCategories.filter(c => !c.parent_slug)) {
      const created = await strapi.documents('api::product-category.product-category').create({
        data: {
          name: category.name,
          slug: category.slug,
          description: category.description,
          is_active: category.is_active,
          position: category.position,
          publishedAt: new Date()
        }
      });
      createdCategories.set(category.slug, created);
      console.log(`Created category: ${category.name}`);
    }
    
    // Then create child categories
    for (const category of sampleCategories.filter(c => c.parent_slug)) {
      const parent = createdCategories.get(category.parent_slug);
      if (parent) {
        const created = await strapi.documents('api::product-category.product-category').create({
          data: {
            name: category.name,
            slug: category.slug,
            description: category.description,
            is_active: category.is_active,
            position: category.position,
            parent: parent.documentId,
            publishedAt: new Date()
          }
        });
        createdCategories.set(category.slug, created);
        console.log(`Created child category: ${category.name}`);
      }
    }

    // 3. Create products with variants
    console.log('Creating products and variants...');
    const createdProducts = new Map();
    
    for (const productData of sampleProducts) {
      // Get category IDs
      const categoryIds = productData.categories
        .map(slug => createdCategories.get(slug)?.documentId)
        .filter(Boolean);

      // Create product
      const product = await strapi.documents('api::product.product').create({
        data: {
          title: productData.title,
          slug: productData.slug,
          short_description: productData.short_description,
          long_description: productData.long_description,
          highlights: JSON.stringify(productData.highlights),
          status: productData.status,
          is_virtual: productData.is_virtual,
          brand: productData.brand,
          tags: JSON.stringify(productData.tags),
          seo: JSON.stringify(productData.seo),
          categories: categoryIds,
          publishedAt: new Date()
        }
      });
      
      createdProducts.set(productData.slug, product);
      console.log(`Created product: ${productData.title}`);

      // Create product attribute values
      for (const [attrName, attrValue] of Object.entries(productData.variants[0].attributes)) {
        const attribute = createdAttributes.get(attrName);
        if (attribute) {
          await strapi.documents('api::product-attribute-value.product-attribute-value').create({
            data: {
              value: JSON.stringify(attrValue),
              product: product.documentId,
              attribute: attribute.documentId
            }
          });
        }
      }

      // Create variants
      for (const variantData of productData.variants) {
        const variant = await strapi.documents('api::product-variant.product-variant').create({
          data: {
            sku: variantData.sku,
            barcode: variantData.barcode,
            attributes: JSON.stringify(variantData.attributes),
            price: variantData.price,
            currency: variantData.currency,
            list_price: variantData.list_price,
            weight: variantData.weight,
            dimensions: JSON.stringify(variantData.dimensions),
            is_active: variantData.is_active,
            stock_policy: variantData.stock_policy,
            product: product.documentId
          }
        });

        console.log(`Created variant: ${variantData.sku}`);

        // Create inventory level
        await strapi.documents('api::inventory-level.inventory-level').create({
          data: {
            on_hand: variantData.inventory.on_hand,
            allocated: variantData.inventory.allocated,
            safety_stock: variantData.inventory.safety_stock,
            warehouse_id: 'main-warehouse',
            variant: variant.documentId,
            last_reconciled_at: new Date()
          }
        });

        // Create pricing record
        await strapi.documents('api::product-price.product-price').create({
          data: {
            amount: variantData.price,
            currency: variantData.currency,
            type: 'base',
            variant: variant.documentId
          }
        });

        if (variantData.list_price && variantData.list_price > variantData.price) {
          await strapi.documents('api::product-price.product-price').create({
            data: {
              amount: variantData.list_price,
              currency: variantData.currency,
              type: 'sale',
              starts_at: new Date(),
              ends_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
              variant: variant.documentId
            }
          });
        }
      }
    }

    // 4. Create product reviews
    console.log('Creating product reviews...');
    for (const review of sampleReviews) {
      const product = createdProducts.get(review.product_slug);
      if (product) {
        await strapi.documents('api::product-review.product-review').create({
          data: {
            rating: review.rating,
            title: review.title,
            body: review.body,
            status: review.status,
            author_name: review.author_name,
            author_email: review.author_email,
            verified_purchase: review.verified_purchase,
            product: product.documentId
          }
        });
        console.log(`Created review for: ${review.product_slug}`);
      }
    }

    // 5. Create product relations
    console.log('Creating product relations...');
    const productArray = Array.from(createdProducts.values());
    if (productArray.length >= 2) {
      // Create some cross-sell relations
      await strapi.documents('api::product-relation.product-relation').create({
        data: {
          relation_type: 'cross',
          position: 1,
          strength: 0.8,
          product: productArray[0].documentId, // iPhone
          related_product: productArray[1].documentId // MacBook
        }
      });

      await strapi.documents('api::product-relation.product-relation').create({
        data: {
          relation_type: 'upsell',
          position: 1,
          strength: 0.7,
          product: productArray[0].documentId, // iPhone
          related_product: productArray[3]?.documentId // eBook
        }
      });
    }

    console.log('Product data seeding completed successfully!');
    
    return {
      categories: createdCategories.size,
      products: createdProducts.size,
      attributes: createdAttributes.size,
      reviews: sampleReviews.length
    };

  } catch (error) {
    console.error('Error seeding product data:', error);
    throw error;
  }
}

// Set public permissions for product APIs
async function setProductPermissions(strapi: Strapi) {
  console.log('Setting public permissions for product APIs...');
  
  const publicRole = await strapi.query('plugin::users-permissions.role').findOne({
    where: { type: 'public' }
  });

  if (!publicRole) {
    console.error('Public role not found');
    return;
  }

  const productPermissions = {
    'product': ['find', 'findOne'],
    'product-variant': ['find', 'findOne'],
    'product-category': ['find', 'findOne'],
    'product-review': ['find', 'findOne', 'create'],
    'product-question': ['find', 'findOne', 'create'],
    'attribute-definition': ['find', 'findOne'],
    'product-attribute-value': ['find', 'findOne'],
    'product-media': ['find', 'findOne'],
    'inventory-level': ['find', 'findOne'],
    'product-price': ['find', 'findOne'],
    'cart': ['find', 'findOne', 'create', 'update'],
    'cart-item': ['find', 'findOne', 'create', 'update', 'delete'],
    'inventory-reservation': ['find', 'findOne'],
    'order': ['find', 'findOne', 'create', 'update'],
    'order-item': ['find', 'findOne'],
    'order-event': ['find', 'findOne'],
    'payment': ['find', 'findOne', 'create', 'update'],
    'stripe-customer': ['find', 'findOne', 'create', 'update'],
    'payment-method': ['find', 'findOne', 'create', 'update', 'delete'],
    'stripe-event': ['find', 'findOne'],
    'stripe-refund': ['find', 'findOne'],
    'payment-ledger': ['find', 'findOne'],
    'shipping-method': ['find', 'findOne'],
    'shipment': ['find', 'findOne', 'create', 'update'],
    'shipping-rates-cache': ['find', 'findOne', 'create', 'update', 'delete']
  };

  const permissionsToCreate = [];
  for (const [controller, actions] of Object.entries(productPermissions)) {
    for (const action of actions) {
      permissionsToCreate.push(
        strapi.query('plugin::users-permissions.permission').create({
          data: {
            action: `api::${controller}.${controller}.${action}`,
            role: publicRole.id
          }
        })
      );
    }
  }

  await Promise.all(permissionsToCreate);
  console.log('Product permissions set successfully');
}

// Check if product data already exists
async function shouldImportProductData(strapi: Strapi): Promise<boolean> {
  const pluginStore = strapi.store({
    environment: strapi.config.environment,
    type: 'type',
    name: 'setup'
  });
  
  const productDataImported = await pluginStore.get({ key: 'productDataImported' });
  if (!productDataImported) {
    await pluginStore.set({ key: 'productDataImported', value: true });
    return true;
  }
  
  return false;
}

// Main seed function
async function seedProductApp() {
  const shouldImport = await shouldImportProductData(strapi);
  
  if (shouldImport) {
    try {
      console.log('Setting up product data...');
      await setProductPermissions(strapi);
      const stats = await seedProductData(strapi);
      console.log('Product setup completed successfully!');
      console.log('Stats:', stats);
    } catch (error) {
      console.error('Could not import product data:', error);
      throw error;
    }
  } else {
    console.log('Product data has already been imported.');
  }
}

// Export for use as standalone script
export { seedProductApp, seedProductData, setProductPermissions };

// If run directly
async function main() {
  const { createStrapi, compileStrapi } = require('@strapi/strapi');
  
  const appContext = await compileStrapi();
  const app = await createStrapi(appContext).load();
  
  app.log.level = 'error';
  
  await seedProductApp();
  await app.destroy();
  
  process.exit(0);
}

// Check if this file is being run directly
if (require.main === module) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
