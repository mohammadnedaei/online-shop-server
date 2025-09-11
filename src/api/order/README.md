# Orders API

This API provides comprehensive order management functionality for the e-commerce system, including order creation, lifecycle management, and immutable snapshots.

## Features

- **Immutable Snapshots**: Product names, prices, and shipping details are stored at time of order
- **Order Lifecycle**: Complete lifecycle management from pending to completed/refunded
- **Event Tracking**: Comprehensive audit trail with order events
- **Invoice Generation**: Generate invoices for orders
- **Statistics**: Order analytics and reporting
- **Refund Processing**: Handle order refunds and cancellations

## API Endpoints

### Order Management

#### Create Order from Cart
```http
POST /api/orders
Content-Type: application/json

{
  "cart_id": "cart-uuid",
  "buyer_id": "user-uuid",           // Optional: for authenticated users
  "billing_address": {
    "first_name": "John",
    "last_name": "Doe",
    "address1": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zip": "10001",
    "country": "US",
    "email": "john@example.com",
    "phone": "+1234567890"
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
  "shipping_method": {
    "name": "Standard Shipping",
    "cost": 5.99,
    "estimated_days": 3
  }
}
```

**Response:**
```json
{
  "data": {
    "id": "order-uuid",
    "order_number": "ORD-12345678-ABC1",
    "buyer_id": "user-uuid",
    "cart": "cart-uuid",
    "status": "pending",
    "currency": "USD",
    "totals": {
      "subtotal": 99.99,
      "discount": 10.00,
      "tax": 8.99,
      "shipping": 5.99,
      "total": 104.97
    },
    "billing_address": { /* billing address */ },
    "shipping_address": { /* shipping address */ },
    "shipping_method": { /* shipping method */ },
    "placed_at": "2024-01-01T12:00:00.000Z",
    "items": [
      {
        "id": "item-uuid",
        "name": "Product Name",
        "sku": "PROD-001",
        "quantity": 2,
        "unit_price": 49.99,
        "currency": "USD",
        "totals": {
          "subtotal": 99.98,
          "tax": 0,
          "discount": 0,
          "total": 99.98
        }
      }
    ],
    "events": [
      {
        "id": "event-uuid",
        "event_type": "created",
        "event_data": {
          "cart_id": "cart-uuid",
          "buyer_id": "user-uuid",
          "items_count": 1,
          "total_amount": 104.97
        },
        "createdAt": "2024-01-01T12:00:00.000Z"
      }
    ]
  },
  "meta": {
    "message": "Order created successfully"
  }
}
```

#### Get Order Details
```http
GET /api/orders/{id}
```

**Response:**
```json
{
  "data": {
    "id": "order-uuid",
    "order_number": "ORD-12345678-ABC1",
    "status": "paid",
    "currency": "USD",
    "totals": { /* order totals */ },
    "billing_address": { /* billing address */ },
    "shipping_address": { /* shipping address */ },
    "placed_at": "2024-01-01T12:00:00.000Z",
    "paid_at": "2024-01-01T12:05:00.000Z",
    "items": [ /* order items */ ],
    "events": [ /* order events */ ]
  }
}
```

#### Get Orders by Buyer
```http
GET /api/orders?buyer_id=user-uuid
```

**Response:**
```json
{
  "data": [
    {
      "id": "order-uuid-1",
      "order_number": "ORD-12345678-ABC1",
      "status": "completed",
      "placed_at": "2024-01-01T12:00:00.000Z",
      "totals": { "total": 104.97 }
    },
    {
      "id": "order-uuid-2",
      "order_number": "ORD-12345679-ABC2",
      "status": "shipped",
      "placed_at": "2024-01-02T10:00:00.000Z",
      "totals": { "total": 89.99 }
    }
  ]
}
```

### Order Lifecycle Management

#### Mark Order as Paid
```http
POST /api/orders/{id}/mark-paid
Content-Type: application/json

{
  "payment_method": "credit_card",
  "transaction_id": "txn_123456789"
}
```

**Response:**
```json
{
  "data": {
    "id": "order-uuid",
    "status": "paid"
  },
  "meta": {
    "message": "Order marked as paid successfully"
  }
}
```

#### Fulfill Order (Create Shipment)
```http
POST /api/orders/{id}/fulfill
Content-Type: application/json

{
  "tracking_number": "1Z999AA1234567890",
  "carrier": "UPS",
  "notes": "Package shipped via UPS Ground"
}
```

**Response:**
```json
{
  "data": {
    "id": "order-uuid",
    "status": "shipped",
    "tracking_number": "1Z999AA1234567890",
    "carrier": "UPS"
  },
  "meta": {
    "message": "Order fulfilled successfully"
  }
}
```

#### Cancel Order
```http
POST /api/orders/{id}/cancel
Content-Type: application/json

{
  "reason": "Customer requested cancellation"
}
```

**Response:**
```json
{
  "data": {
    "id": "order-uuid",
    "status": "cancelled"
  },
  "meta": {
    "message": "Order cancelled successfully"
  }
}
```

#### Generate Invoice
```http
GET /api/orders/{id}/invoice
```

**Response:**
```json
{
  "data": {
    "invoice_number": "INV-ORD-12345678-ABC1",
    "order_number": "ORD-12345678-ABC1",
    "order_date": "2024-01-01T12:00:00.000Z",
    "status": "paid",
    "currency": "USD",
    "buyer": {
      "id": "user-uuid",
      "billing_address": { /* billing address */ }
    },
    "shipping": {
      "address": { /* shipping address */ },
      "method": { /* shipping method */ }
    },
    "items": [
      {
        "name": "Product Name",
        "sku": "PROD-001",
        "quantity": 2,
        "unit_price": 49.99,
        "total": 99.98,
        "attributes": {}
      }
    ],
    "totals": {
      "subtotal": 99.99,
      "discount": 10.00,
      "tax": 8.99,
      "shipping": 5.99,
      "total": 104.97
    },
    "generated_at": "2024-01-01T12:30:00.000Z"
  },
  "meta": {
    "message": "Invoice generated successfully"
  }
}
```

## Data Models

### Order
- `id`: UUID primary key
- `order_number`: Human-readable unique order number
- `buyer_id`: User ID (nullable for guest orders)
- `cart`: Reference to source cart
- `status`: Order status (pending, paid, processing, shipped, completed, cancelled, refunded)
- `currency`: 3-character currency code
- `totals`: Immutable snapshot of order totals
- `billing_address`: Customer billing information
- `shipping_address`: Delivery address
- `shipping_method`: Shipping method details
- `placed_at`: When order was placed
- `paid_at`: When payment was received
- `fulfilled_at`: When order was shipped
- `cancelled_at`: When order was cancelled
- `metadata`: Additional order metadata

### Order Item
- `id`: UUID primary key
- `order`: Reference to parent order
- `product`: Reference to product (nullable)
- `variant`: Reference to product variant (nullable)
- `sku`: Product SKU
- `name`: Product name at time of order (immutable)
- `quantity`: Item quantity
- `unit_price`: Price per unit at time of order (immutable)
- `currency`: Price currency
- `totals`: Line item totals
- `attributes`: Product attributes at time of order

### Order Event
- `id`: UUID primary key
- `order`: Reference to order
- `event_type`: Type of event (created, paid, shipped, etc.)
- `event_data`: Event-specific data
- `user_id`: User who triggered the event
- `notes`: Additional notes
- `createdAt`: When event occurred

## Order Lifecycle

### Status Flow
1. **pending** → paid, cancelled
2. **paid** → processing, cancelled
3. **processing** → shipped, cancelled
4. **shipped** → completed, cancelled
5. **completed** → refunded
6. **cancelled** → (terminal state)
7. **refunded** → (terminal state)

### Events
The system emits the following events:
- `order.created` - Order created from cart
- `order.paid` - Payment received
- `order.processing` - Order being prepared
- `order.shipped` - Order shipped
- `order.completed` - Order delivered
- `order.cancelled` - Order cancelled
- `order.refunded` - Order refunded

## Business Logic

### Immutable Snapshots
- Product names, prices, and attributes are stored at time of order
- Shipping method details are captured when order is placed
- Totals are calculated and stored as immutable snapshots
- Address information is stored as provided during checkout

### Order Number Generation
- Format: `ORD-{timestamp}-{random}`
- Example: `ORD-12345678-ABC1`
- Guaranteed unique across all orders

### Inventory Management
- Orders create immutable snapshots of product data
- Inventory reservations are released when order is cancelled
- No direct inventory updates from order system

### Event Tracking
- Every status change creates an order event
- Events include relevant data and timestamps
- Full audit trail for compliance and debugging

## Error Handling

### Common Error Responses

#### 400 Bad Request
```json
{
  "data": null,
  "error": {
    "status": 400,
    "name": "BadRequestError",
    "message": "Cart is empty",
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
    "message": "Order not found",
    "details": {}
  }
}
```

#### 409 Conflict
```json
{
  "data": null,
  "error": {
    "status": 409,
    "name": "ConflictError",
    "message": "Cannot cancel order with status: completed",
    "details": {}
  }
}
```

## Performance Considerations

### Database Optimization
- Indexes on frequently queried fields (buyer_id, order_number, status)
- Efficient relationship joins for order items and events
- Pagination for large order lists

### Caching Strategy
- Order data is read-mostly after creation
- Invoice generation can be cached
- Statistics can be pre-calculated

### Scalability
- Order creation is write-heavy but isolated
- Event tracking is append-only
- Immutable snapshots prevent complex updates

## Security

### Access Control
- Public read access for order operations
- Order ownership validation
- Sensitive data filtering in responses

### Data Privacy
- Customer information is protected
- Payment data is not stored (use external payment provider)
- Audit trail for compliance

### Validation
- Input validation on all endpoints
- Status transition validation
- Business rule enforcement
