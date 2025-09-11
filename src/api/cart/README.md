# Cart & Checkout API

This API provides comprehensive cart and checkout functionality for the e-commerce system, including persistent carts, inventory reservations, and checkout validation.

## Features

- **Persistent Carts**: Support for both guest and authenticated user carts
- **Multi-device Sync**: Carts can be synced across devices using session IDs
- **Inventory Reservations**: TTL-based inventory reservations during checkout
- **Coupon System**: Support for discount codes and coupons
- **Checkout Validation**: Comprehensive validation before order creation
- **Background Cleanup**: Automatic cleanup of expired carts and reservations

## API Endpoints

### Cart Management

#### Create/Get Cart
```http
POST /api/carts
Content-Type: application/json

{
  "owner_id": "user-uuid",     // Optional: for authenticated users
  "session_id": "session-id",  // Optional: for guest users
  "currency": "USD"            // Optional: defaults to USD
}
```

**Response:**
```json
{
  "data": {
    "id": "cart-uuid",
    "owner_id": "user-uuid",
    "session_id": "session-id",
    "currency": "USD",
    "status": "active",
    "totals": {
      "subtotal": 0,
      "discount": 0,
      "tax": 0,
      "shipping": 0,
      "total": 0
    },
    "expires_at": "2024-01-01T24:00:00.000Z",
    "items": [],
    "reservations": []
  },
  "meta": {
    "message": "Cart created successfully"
  }
}
```

#### Get Cart Details
```http
GET /api/carts/{id}
```

**Response:**
```json
{
  "data": {
    "id": "cart-uuid",
    "owner_id": "user-uuid",
    "session_id": "session-id",
    "currency": "USD",
    "status": "active",
    "totals": {
      "subtotal": 99.99,
      "discount": 10.00,
      "tax": 8.99,
      "shipping": 5.99,
      "total": 104.97
    },
    "expires_at": "2024-01-01T24:00:00.000Z",
    "items": [
      {
        "id": "item-uuid",
        "product": {
          "id": "product-uuid",
          "name": "Product Name",
          "sku": "PROD-001"
        },
        "variant": {
          "id": "variant-uuid",
          "sku": "VAR-001",
          "attributes": {
            "size": "M",
            "color": "Blue"
          }
        },
        "quantity": 2,
        "price": 49.99,
        "currency": "USD",
        "attributes": {
          "gift_wrap": true
        }
      }
    ],
    "reservations": []
  }
}
```

### Cart Items

#### Add/Update Item
```http
PUT /api/carts/{id}/items
Content-Type: application/json

{
  "product_id": "product-uuid",
  "variant_id": "variant-uuid",  // Optional
  "quantity": 2,
  "attributes": {                // Optional
    "gift_wrap": true,
    "message": "Happy Birthday!"
  }
}
```

**Response:**
```json
{
  "data": {
    "id": "item-uuid",
    "cart": "cart-uuid",
    "product": "product-uuid",
    "variant": "variant-uuid",
    "sku": "VAR-001",
    "quantity": 2,
    "price": 49.99,
    "currency": "USD",
    "attributes": {
      "gift_wrap": true,
      "message": "Happy Birthday!"
    }
  },
  "meta": {
    "message": "Item added to cart"
  }
}
```

#### Remove Item
```http
DELETE /api/carts/{id}/items/{itemId}
```

**Response:**
```json
{
  "data": null,
  "meta": {
    "message": "Item removed from cart"
  }
}
```

### Coupons

#### Apply Coupon
```http
POST /api/carts/{id}/apply-coupon
Content-Type: application/json

{
  "coupon_code": "SAVE10"
}
```

**Response:**
```json
{
  "data": {
    "coupon_code": "SAVE10"
  },
  "meta": {
    "message": "Coupon applied successfully"
  }
}
```

### Checkout

#### Process Checkout
```http
POST /api/carts/{id}/checkout
Content-Type: application/json

{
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
  },
  "billing_address": {
    "first_name": "John",
    "last_name": "Doe",
    "address1": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zip": "10001",
    "country": "US"
  }
}
```

**Response:**
```json
{
  "data": {
    "cart_id": "cart-uuid",
    "reservations": [
      {
        "id": "reservation-uuid",
        "reservation_id": "res_1234567890_abc123def",
        "variant": "variant-uuid",
        "quantity": 2,
        "status": "active",
        "expires_at": "2024-01-01T15:15:00.000Z"
      }
    ],
    "order_id": "order-uuid",
    "status": "checkout_completed"
  },
  "meta": {
    "message": "Checkout completed successfully"
  }
}
```

## Data Models

### Cart
- `id`: UUID primary key
- `owner_id`: User ID (nullable for guest carts)
- `session_id`: Session token for guest carts
- `currency`: 3-character currency code
- `status`: active, checked_out, abandoned
- `metadata`: Additional cart metadata (channel, device, locale)
- `coupon_codes`: Array of applied coupon codes
- `totals`: Cached totals object
- `expires_at`: Cart expiration timestamp
- `created_at`: Creation timestamp
- `updated_at`: Last update timestamp

### Cart Item
- `id`: UUID primary key
- `cart`: Reference to parent cart
- `product`: Reference to product
- `variant`: Reference to product variant (optional)
- `sku`: Product SKU
- `quantity`: Item quantity
- `price`: Effective price at time of addition
- `currency`: Price currency
- `attributes`: Chosen product options
- `metadata`: Additional item metadata
- `added_at`: When item was added to cart

### Inventory Reservation
- `id`: UUID primary key
- `reservation_id`: Unique reservation identifier
- `cart`: Reference to cart
- `variant`: Reference to product variant
- `quantity`: Reserved quantity
- `status`: active, released, confirmed
- `expires_at`: Reservation expiration (15 minutes)
- `metadata`: Additional reservation data

## Business Logic

### Cart Lifecycle
1. **Creation**: Cart created with 24-hour expiration
2. **Active State**: Items can be added/removed, coupons applied
3. **Checkout**: Inventory reserved, payment processed
4. **Completed**: Cart marked as checked_out, order created
5. **Abandoned**: Expired carts marked as abandoned, reservations released

### Inventory Reservations
- Created during checkout process
- 15-minute TTL to prevent indefinite holds
- Automatically released when expired or cart abandoned
- Atomic operations to prevent overselling

### Background Cleanup
- Runs every 5 minutes
- Marks expired carts as abandoned
- Releases expired inventory reservations
- Emits events for monitoring and analytics

## Events

The system emits the following events:
- `cart.updated`: Cart totals or items changed
- `cart.checked_out`: Cart successfully checked out
- `cart.abandoned`: Cart marked as abandoned
- `cart.reservation.created`: New inventory reservation created
- `cart.reservation.released`: Inventory reservation released

## Error Handling

### Common Error Responses

#### 400 Bad Request
```json
{
  "data": null,
  "error": {
    "status": 400,
    "name": "BadRequestError",
    "message": "Insufficient inventory",
    "details": {}
  }
}
```

#### 404 Not Found
```json
{
  "data": null,
  "error": {
    "status": 404,
    "name": "NotFoundError",
    "message": "Cart not found",
    "details": {}
  }
}
```

#### 403 Forbidden
```json
{
  "data": null,
  "error": {
    "status": 403,
    "name": "ForbiddenError",
    "message": "Cannot modify inactive cart",
    "details": {}
  }
}
```

## Performance Considerations

### Caching Strategy
- Cart totals are denormalized for fast reads
- Totals recalculated on every cart modification
- Inventory levels checked in real-time

### Database Optimization
- Indexes on cart lookups (owner_id, session_id)
- Indexes on cart items (cart_id)
- Indexes on reservations (cart, variant, expires_at)

### Concurrency
- Inventory reservations use atomic operations
- Cart modifications are serialized per cart
- Background cleanup runs independently

## Security

### Access Control
- Public read access for cart operations
- Cart ownership validation
- Session-based guest cart access

### Data Validation
- Input validation on all endpoints
- Inventory availability checks
- Price validation against current product prices

### Rate Limiting
- API rate limits to prevent abuse
- Higher limits for authenticated users
- Special limits for checkout operations
