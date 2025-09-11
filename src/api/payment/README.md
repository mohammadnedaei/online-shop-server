# Stripe Payment Integration API

This API provides comprehensive Stripe payment integration for the e-commerce system, including payment processing, webhook handling, and customer management.

## Features

- **Stripe Integration**: Full Stripe SDK integration with PaymentIntents
- **Webhook Handling**: Secure webhook processing with signature verification
- **Customer Management**: Stripe customer mapping and payment method storage
- **Payment Methods**: Saved payment methods for returning customers
- **Refund Processing**: Complete refund handling with Stripe
- **Ledger System**: Immutable payment ledger for accounting
- **Event Tracking**: Comprehensive payment event system

## Environment Variables

Add these to your `.env` file:

```env
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRAPI_URL=http://localhost:1337
```

## API Endpoints

### Payment Management

#### Create Payment
```http
POST /api/payments
Content-Type: application/json

{
  "order_id": "order-uuid",
  "amount": 99.99,
  "currency": "USD",
  "payment_method_id": "pm_1234567890",  // Optional
  "save_payment_method": true,           // Optional
  "capture_method": "automatic",         // Optional: automatic|manual
  "idempotency_key": "unique-key"        // Optional
}
```

**Response:**
```json
{
  "data": {
    "id": "payment-uuid",
    "order": "order-uuid",
    "amount": 99.99,
    "currency": "USD",
    "status": "requires_confirmation",
    "payment_provider": "stripe",
    "stripe_payment_intent_id": "pi_1234567890",
    "stripe_customer_id": "cus_1234567890",
    "client_secret": "pi_1234567890_secret_...",
    "requires_action": false,
    "next_action": null
  },
  "meta": {
    "message": "Payment created successfully"
  }
}
```

#### Capture Payment
```http
POST /api/payments/{id}/capture
```

**Response:**
```json
{
  "data": {
    "id": "payment-uuid",
    "status": "succeeded",
    "captured_at": "2024-01-01T12:00:00.000Z"
  },
  "meta": {
    "message": "Payment captured successfully"
  }
}
```

#### Refund Payment
```http
POST /api/payments/{id}/refund
Content-Type: application/json

{
  "amount": 50.00,  // Optional: partial refund
  "reason": "requested_by_customer"
}
```

**Response:**
```json
{
  "data": {
    "payment": {
      "id": "payment-uuid",
      "status": "partially_refunded",
      "refund_total": 50.00
    },
    "refund": {
      "id": "refund-uuid",
      "stripe_refund_id": "re_1234567890",
      "amount": 50.00,
      "currency": "USD",
      "status": "succeeded"
    }
  },
  "meta": {
    "message": "Refund created successfully"
  }
}
```

### Payment Methods

#### Get Customer Payment Methods
```http
GET /api/buyers/{buyer_id}/payment-methods
```

**Response:**
```json
{
  "data": [
    {
      "id": "pm-uuid",
      "stripe_payment_method_id": "pm_1234567890",
      "type": "card",
      "card_brand": "visa",
      "card_last4": "4242",
      "card_exp_month": 12,
      "card_exp_year": 2025,
      "is_default": true,
      "billing_details": {
        "name": "John Doe",
        "email": "john@example.com"
      }
    }
  ]
}
```

#### Attach Payment Method
```http
POST /api/buyers/{buyer_id}/payment-methods
Content-Type: application/json

{
  "payment_method_id": "pm_1234567890",
  "set_as_default": true
}
```

#### Detach Payment Method
```http
DELETE /api/payment-methods/{id}
```

### Webhook Endpoint

#### Stripe Webhook
```http
POST /api/webhooks/stripe
Stripe-Signature: t=1234567890,v1=...
Content-Type: application/json

{
  "id": "evt_1234567890",
  "object": "event",
  "type": "payment_intent.succeeded",
  "data": {
    "object": {
      "id": "pi_1234567890",
      "status": "succeeded",
      "amount": 9999,
      "currency": "usd"
    }
  }
}
```

## Data Models

### Payment
- `id`: UUID primary key
- `order`: Reference to order
- `amount`: Payment amount
- `currency`: Payment currency
- `status`: Stripe payment status
- `payment_provider`: Payment provider (stripe)
- `stripe_payment_intent_id`: Stripe PaymentIntent ID
- `stripe_charge_id`: Stripe Charge ID
- `stripe_customer_id`: Stripe Customer ID
- `provider_response`: Raw Stripe response
- `idempotency_key`: Idempotency key for retries
- `captured_at`: When payment was captured
- `authorized_at`: When payment was authorized
- `failed_at`: When payment failed
- `refund_total`: Total refunded amount
- `fees`: Payment fees breakdown
- `reconciled`: Reconciliation status

### Stripe Customer
- `id`: UUID primary key
- `buyer_id`: Local user ID
- `stripe_customer_id`: Stripe Customer ID
- `default_payment_method_id`: Default payment method
- `metadata`: Additional metadata

### Payment Method
- `id`: UUID primary key
- `buyer_id`: Local user ID
- `stripe_customer`: Reference to Stripe customer
- `stripe_payment_method_id`: Stripe PaymentMethod ID
- `type`: Payment method type (card, sepa_debit, etc.)
- `card_brand`: Card brand (visa, mastercard, etc.)
- `card_last4`: Last 4 digits
- `card_exp_month`: Expiration month
- `card_exp_year`: Expiration year
- `billing_details`: Billing information
- `is_default`: Whether this is the default method

### Stripe Event
- `id`: UUID primary key
- `stripe_event_id`: Stripe Event ID
- `payload`: Raw webhook payload
- `verified`: Signature verification status
- `processed`: Processing status
- `processed_at`: When event was processed
- `received_at`: When event was received

### Stripe Refund
- `id`: UUID primary key
- `payment`: Reference to payment
- `stripe_refund_id`: Stripe Refund ID
- `amount`: Refund amount
- `currency`: Refund currency
- `status`: Refund status
- `provider_response`: Raw Stripe response

### Payment Ledger
- `id`: UUID primary key
- `payment`: Reference to payment
- `entry_type`: Type of entry (capture, refund, fee, adjustment)
- `amount`: Entry amount
- `currency`: Entry currency
- `metadata`: Additional entry data

## Payment Flow

### 1. Frontend Payment Collection
```javascript
// Using Stripe Elements
const stripe = Stripe('pk_test_...');
const elements = stripe.elements();

// Create payment method
const {error, paymentMethod} = await stripe.createPaymentMethod({
  type: 'card',
  card: cardElement,
  billing_details: {
    name: 'John Doe',
    email: 'john@example.com'
  }
});
```

### 2. Create Payment
```javascript
const response = await fetch('/api/payments', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    order_id: 'order-uuid',
    amount: 99.99,
    currency: 'USD',
    payment_method_id: paymentMethod.id,
    save_payment_method: true
  })
});

const {data} = await response.json();
```

### 3. Confirm Payment
```javascript
const {error} = await stripe.confirmPayment({
  clientSecret: data.client_secret,
  paymentMethod: paymentMethod.id
});
```

### 4. Handle 3D Secure
```javascript
if (error.type === 'card_error' && error.code === 'authentication_required') {
  const {error: confirmError} = await stripe.confirmPayment({
    clientSecret: data.client_secret,
    paymentMethod: paymentMethod.id,
    return_url: 'https://yoursite.com/return'
  });
}
```

## Webhook Processing

### Supported Events
- `payment_intent.succeeded` - Payment completed
- `payment_intent.payment_failed` - Payment failed
- `charge.refunded` - Refund processed
- `invoice.payment_succeeded` - Invoice payment (if using Stripe Invoicing)

### Event Processing
1. **Signature Verification**: Verify webhook signature using Stripe webhook secret
2. **Event Storage**: Store raw event in `stripe_events` table
3. **Async Processing**: Process event asynchronously to avoid timeouts
4. **Status Updates**: Update payment and order statuses
5. **Ledger Entries**: Create accounting ledger entries
6. **Event Emission**: Emit domain events for external systems

## Security

### Webhook Security
- Signature verification using Stripe webhook secret
- Idempotency handling to prevent duplicate processing
- Raw event storage for audit trail

### Payment Security
- Idempotency keys for safe retries
- PCI compliance through Stripe (no card data stored)
- Secure customer data handling

### API Security
- Input validation on all endpoints
- Rate limiting (implement via middleware)
- Authentication for sensitive operations

## Error Handling

### Common Error Responses

#### 400 Bad Request
```json
{
  "data": null,
  "error": {
    "status": 400,
    "name": "BadRequestError",
    "message": "Payment cannot be captured. Current status: requires_payment_method",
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
    "message": "Payment not found",
    "details": {}
  }
}
```

## Events

### Domain Events
- `payment.created` - Payment created
- `payment.authorized` - Payment authorized
- `payment.captured` - Payment captured
- `payment.failed` - Payment failed
- `payment.refunded` - Payment refunded
- `payment.dispute.created` - Payment dispute created

### Event Data
Each event includes relevant payment data and Stripe IDs for external system integration.

## Testing

### Test Cards
Use Stripe test cards for development:
- `4242424242424242` - Visa (succeeds)
- `4000000000000002` - Visa (declined)
- `4000000000009995` - Visa (insufficient funds)
- `4000000000009987` - Visa (expired card)

### Webhook Testing
Use Stripe CLI for local webhook testing:
```bash
stripe listen --forward-to localhost:1337/api/webhooks/stripe
```

## Performance Considerations

### Database Optimization
- Indexes on frequently queried fields
- Efficient relationship joins
- Pagination for large datasets

### Webhook Processing
- Asynchronous event processing
- Idempotency to prevent duplicate work
- Error handling and retry logic

### Caching Strategy
- Customer data caching
- Payment method caching
- Webhook event deduplication

## Monitoring

### Key Metrics
- Payment success rate
- Webhook processing time
- Failed payment reasons
- Refund rates

### Logging
- Payment creation and updates
- Webhook processing
- Error tracking
- Performance metrics

## Compliance

### PCI DSS
- No card data stored locally
- All sensitive data handled by Stripe
- Secure communication protocols

### GDPR
- Customer data handling
- Right to deletion
- Data portability

### Audit Trail
- Complete payment ledger
- Webhook event history
- User action tracking
