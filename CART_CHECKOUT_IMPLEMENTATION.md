# Cart & Checkout System Implementation

## Overview

I've implemented a comprehensive Cart & Checkout system for your Strapi e-commerce server with the following features:

### ✅ Core Features Implemented

1. **Persistent Carts** - Support for both guest and authenticated user carts
2. **Multi-device Sync** - Carts can be synced using session IDs
3. **Inventory Reservations** - TTL-based reservations during checkout
4. **Coupon System** - Framework for discount codes and coupons
5. **Checkout Validation** - Comprehensive validation before order creation
6. **Background Cleanup** - Automatic cleanup of expired carts and reservations

## 📁 Files Created

### Content Types
- `src/api/cart/content-types/cart/schema.json` - Cart schema
- `src/api/cart-item/content-types/cart-item/schema.json` - Cart item schema
- `src/api/inventory-reservation/content-types/inventory-reservation/schema.json` - Reservation schema

### Controllers
- `src/api/cart/controllers/cart.ts` - Cart controller with full CRUD operations
- `src/api/cart-item/controllers/cart-item.ts` - Cart item controller
- `src/api/inventory-reservation/controllers/inventory-reservation.ts` - Reservation controller

### Services
- `src/api/cart/services/cart.ts` - Cart business logic service
- `src/api/cart-item/services/cart-item.ts` - Cart item service
- `src/api/inventory-reservation/services/inventory-reservation.ts` - Reservation service
- `src/api/background-jobs/services/cleanup.ts` - Background cleanup service

### Routes
- `src/api/cart/routes/cart.ts` - Standard cart routes
- `src/api/cart/routes/custom-routes.ts` - Custom cart API routes
- `src/api/cart-item/routes/cart-item.ts` - Cart item routes
- `src/api/inventory-reservation/routes/inventory-reservation.ts` - Reservation routes

### Documentation & Testing
- `src/api/cart/README.md` - Comprehensive API documentation
- `test-cart-api.ps1` - PowerShell test script
- `CART_CHECKOUT_IMPLEMENTATION.md` - This implementation guide

## 🚀 API Endpoints

### Cart Management
- `POST /api/carts` - Create or get existing cart
- `GET /api/carts/{id}` - Get cart details
- `PUT /api/carts/{id}/items` - Add/update item in cart
- `DELETE /api/carts/{id}/items/{itemId}` - Remove item from cart
- `POST /api/carts/{id}/apply-coupon` - Apply coupon code
- `POST /api/carts/{id}/checkout` - Process checkout

### Standard CRUD
- `GET /api/carts` - List carts
- `PUT /api/carts/{id}` - Update cart
- `DELETE /api/carts/{id}` - Delete cart

## 🏗️ Database Schema

### Cart Table
```sql
carts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NULL,                -- user id (nullable for guest)
  session_id text NULL,              -- optional session token for guest
  currency char(3) NOT NULL,
  status text NOT NULL DEFAULT 'active', -- active, checked_out, abandoned
  metadata jsonb,                    -- channel, device, locale
  coupon_codes text[],               
  totals jsonb,                      -- cached totals {subtotal, discount, tax, shipping, total}
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  expires_at timestamptz NULL
);
```

### Cart Items Table
```sql
cart_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id uuid REFERENCES carts(id) ON DELETE CASCADE,
  product_id uuid NOT NULL,
  variant_id uuid NULL,
  sku text NULL,
  quantity int NOT NULL,
  price numeric(12,2) NOT NULL,      -- effective price snapshot
  currency char(3) NOT NULL,
  attributes jsonb,                  -- chosen options
  metadata jsonb,
  added_at timestamptz DEFAULT now()
);
```

### Inventory Reservations Table
```sql
inventory_reservations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reservation_id text UNIQUE NOT NULL,
  cart_id uuid REFERENCES carts(id) ON DELETE CASCADE,
  variant_id uuid NOT NULL,
  quantity int NOT NULL,
  status text NOT NULL DEFAULT 'active', -- active, released, confirmed
  expires_at timestamptz NOT NULL,
  metadata jsonb,
  created_at timestamptz DEFAULT now()
);
```

## 🔧 Key Features

### 1. Cart Lifecycle Management
- **Creation**: 24-hour expiration for active carts
- **Item Management**: Add, update, remove items with validation
- **Totals Calculation**: Automatic recalculation on changes
- **Status Tracking**: active → checked_out → abandoned

### 2. Inventory Reservations
- **TTL-based**: 15-minute reservations during checkout
- **Atomic Operations**: Prevents overselling
- **Automatic Cleanup**: Background job releases expired reservations
- **Event-driven**: Emits events for monitoring

### 3. Background Cleanup
- **Scheduled Tasks**: Runs every 5 minutes
- **Abandoned Carts**: Marks expired carts as abandoned
- **Reservation Cleanup**: Releases expired inventory reservations
- **Event Emission**: Tracks cleanup activities

### 4. Business Logic
- **Price Snapshots**: Items store price at time of addition
- **Inventory Validation**: Real-time stock checking
- **Coupon Framework**: Ready for discount implementation
- **Multi-currency**: Support for different currencies

## 🚦 Usage Examples

### Create a Cart
```bash
curl -X POST http://localhost:1337/api/carts \
  -H "Content-Type: application/json" \
  -d '{
    "session_id": "guest-session-123",
    "currency": "USD"
  }'
```

### Add Item to Cart
```bash
curl -X PUT http://localhost:1337/api/carts/{cart-id}/items \
  -H "Content-Type: application/json" \
  -d '{
    "product_id": "product-uuid",
    "variant_id": "variant-uuid",
    "quantity": 2,
    "attributes": {
      "gift_wrap": true
    }
  }'
```

### Apply Coupon
```bash
curl -X POST http://localhost:1337/api/carts/{cart-id}/apply-coupon \
  -H "Content-Type: application/json" \
  -d '{
    "coupon_code": "SAVE10"
  }'
```

### Checkout
```bash
curl -X POST http://localhost:1337/api/carts/{cart-id}/checkout \
  -H "Content-Type: application/json" \
  -d '{
    "payment_method": {
      "type": "credit_card",
      "token": "payment-token"
    },
    "shipping_address": {
      "first_name": "John",
      "last_name": "Doe",
      "address1": "123 Main St",
      "city": "New York",
      "state": "NY",
      "zip": "10001",
      "country": "US"
    }
  }'
```

## 🔄 Events System

The system emits the following events:
- `cart.updated` - Cart totals or items changed
- `cart.checked_out` - Cart successfully checked out
- `cart.abandoned` - Cart marked as abandoned
- `cart.reservation.created` - New inventory reservation created
- `cart.reservation.released` - Inventory reservation released
- `server.started` - Server startup event

## 🛠️ Setup Instructions

1. **Build the project**:
   ```bash
   npm run build
   ```

2. **Run the seed script** to set up permissions:
   ```bash
   npm run seed:products
   ```

3. **Start the server**:
   ```bash
   npm run dev
   ```

4. **Test the API**:
   ```powershell
   .\test-cart-api.ps1
   ```

## 🔍 Testing

The `test-cart-api.ps1` script will test:
1. Cart creation
2. Cart retrieval
3. Item addition (if products exist)
4. Coupon application
5. Cart updates
6. Checkout process (will fail without payment setup)

## ⚠️ Notes & Considerations

### Current Limitations
1. **Payment Integration**: Checkout creates reservations but doesn't process actual payments
2. **Order Creation**: Orders are not created yet (placeholder in checkout)
3. **Coupon Logic**: Coupon validation and calculation logic needs implementation
4. **Tax Calculation**: Tax calculation based on location needs implementation
5. **Shipping Calculation**: Shipping cost calculation needs implementation

### Next Steps
1. Integrate with payment provider (Stripe, PayPal, etc.)
2. Implement order creation system
3. Add coupon validation and calculation logic
4. Implement tax calculation service
5. Add shipping calculation service
6. Add email notifications for cart events
7. Add analytics and reporting

### Performance Considerations
- Cart totals are denormalized for fast reads
- Background cleanup runs every 5 minutes
- Inventory reservations have 15-minute TTL
- Database indexes on frequently queried fields

## 🎯 Business Logic Highlights

### Atomic Operations
- Inventory reservations prevent overselling
- Cart modifications are serialized per cart
- Background cleanup runs independently

### Data Integrity
- Price snapshots prevent price changes during checkout
- Inventory validation at multiple points
- Automatic cleanup of expired data

### Scalability
- Session-based guest carts
- Efficient database queries with proper indexing
- Event-driven architecture for monitoring

The implementation provides a solid foundation for a production-ready cart and checkout system with room for future enhancements and integrations.
