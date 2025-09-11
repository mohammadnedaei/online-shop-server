# Test Stripe Payment API
Write-Host "Testing Stripe Payment API..." -ForegroundColor Green

$baseUrl = "http://localhost:1337/api"
$paymentId = $null
$orderId = $null

# Test 1: Create Order and Payment
Write-Host "`n1. Creating order and payment..." -ForegroundColor Yellow
try {
    # First, create a cart
    $createCartBody = @{
        session_id = "test-payment-session-123"
        currency = "USD"
    } | ConvertTo-Json

    $cartResponse = Invoke-RestMethod -Uri "$baseUrl/carts" -Method POST -Body $createCartBody -ContentType "application/json"
    $cartId = $cartResponse.data.id
    Write-Host "✅ Cart created: $cartId" -ForegroundColor Green

    # Add item to cart (if products exist)
    $productsResponse = Invoke-RestMethod -Uri "$baseUrl/products" -Method GET
    if ($productsResponse.data -and $productsResponse.data.Count -gt 0) {
        $product = $productsResponse.data[0]
        Write-Host "Using product: $($product.attributes.name)" -ForegroundColor Cyan
        
        $addItemBody = @{
            product_id = $product.id
            quantity = 1
        } | ConvertTo-Json

        Invoke-RestMethod -Uri "$baseUrl/carts/$cartId/items" -Method PUT -Body $addItemBody -ContentType "application/json" | Out-Null
        Write-Host "✅ Item added to cart" -ForegroundColor Green
    }

    # Create order
    $createOrderBody = @{
        cart_id = $cartId
        buyer_id = "test-payment-user-123"
        billing_address = @{
            first_name = "John"
            last_name = "Doe"
            address1 = "123 Main St"
            city = "New York"
            state = "NY"
            zip = "10001"
            country = "US"
            email = "john@example.com"
        }
        shipping_address = @{
            first_name = "John"
            last_name = "Doe"
            address1 = "123 Main St"
            city = "New York"
            state = "NY"
            zip = "10001"
            country = "US"
        }
    } | ConvertTo-Json

    $orderResponse = Invoke-RestMethod -Uri "$baseUrl/orders" -Method POST -Body $createOrderBody -ContentType "application/json"
    $orderId = $orderResponse.data.id
    Write-Host "✅ Order created: $($orderResponse.data.order_number)" -ForegroundColor Green

    # Create payment
    $createPaymentBody = @{
        order_id = $orderId
        amount = 99.99
        currency = "USD"
        capture_method = "automatic"
        idempotency_key = "test-payment-$(Get-Date -Format 'yyyyMMddHHmmss')"
    } | ConvertTo-Json

    $paymentResponse = Invoke-RestMethod -Uri "$baseUrl/payments" -Method POST -Body $createPaymentBody -ContentType "application/json"
    $paymentId = $paymentResponse.data.id
    Write-Host "✅ Payment created successfully" -ForegroundColor Green
    Write-Host "Payment ID: $paymentId" -ForegroundColor Green
    Write-Host "Status: $($paymentResponse.data.status)" -ForegroundColor Green
    Write-Host "Client Secret: $($paymentResponse.data.client_secret)" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to create payment: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $responseBody = $reader.ReadToEnd()
        Write-Host "Response: $responseBody" -ForegroundColor Red
    }
    exit 1
}

# Test 2: Get Payment Details
Write-Host "`n2. Getting payment details..." -ForegroundColor Yellow
try {
    $paymentResponse = Invoke-RestMethod -Uri "$baseUrl/payments/$paymentId" -Method GET
    Write-Host "✅ Payment retrieved successfully" -ForegroundColor Green
    Write-Host "Amount: $($paymentResponse.data.amount)" -ForegroundColor Green
    Write-Host "Currency: $($paymentResponse.data.currency)" -ForegroundColor Green
    Write-Host "Status: $($paymentResponse.data.status)" -ForegroundColor Green
    Write-Host "Stripe Payment Intent: $($paymentResponse.data.stripe_payment_intent_id)" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to get payment: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: Test Payment Methods (if buyer exists)
Write-Host "`n3. Testing payment methods..." -ForegroundColor Yellow
try {
    $paymentMethodsResponse = Invoke-RestMethod -Uri "$baseUrl/buyers/test-payment-user-123/payment-methods" -Method GET
    Write-Host "✅ Payment methods retrieved successfully" -ForegroundColor Green
    Write-Host "Found $($paymentMethodsResponse.data.Count) payment methods" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to get payment methods: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 4: Test Refund (simulate successful payment first)
Write-Host "`n4. Testing refund..." -ForegroundColor Yellow
try {
    # Note: In a real scenario, you would need to simulate a successful payment
    # For testing, we'll just show the API call structure
    $refundBody = @{
        amount = 50.00
        reason = "requested_by_customer"
    } | ConvertTo-Json

    Write-Host "⚠️ Refund test skipped - requires successful payment first" -ForegroundColor Yellow
    Write-Host "To test refund, first complete a payment with Stripe test card" -ForegroundColor Yellow
    Write-Host "Refund API: POST $baseUrl/payments/$paymentId/refund" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Refund test failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 5: Test Webhook Endpoint
Write-Host "`n5. Testing webhook endpoint..." -ForegroundColor Yellow
try {
    $webhookBody = @{
        id = "evt_test_webhook"
        object = "event"
        type = "payment_intent.succeeded"
        data = @{
            object = @{
                id = "pi_test_123"
                status = "succeeded"
                amount = 9999
                currency = "usd"
            }
        }
    } | ConvertTo-Json

    # Note: This will fail without proper Stripe signature
    Write-Host "⚠️ Webhook test skipped - requires Stripe signature" -ForegroundColor Yellow
    Write-Host "Webhook endpoint: POST $baseUrl/webhooks/stripe" -ForegroundColor Cyan
    Write-Host "Use Stripe CLI for testing: stripe listen --forward-to localhost:1337/api/webhooks/stripe" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Webhook test failed: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 6: Test Stripe Events
Write-Host "`n6. Testing Stripe events..." -ForegroundColor Yellow
try {
    $eventsResponse = Invoke-RestMethod -Uri "$baseUrl/stripe-events" -Method GET
    Write-Host "✅ Stripe events retrieved successfully" -ForegroundColor Green
    Write-Host "Found $($eventsResponse.data.Count) events" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to get Stripe events: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 7: Test Payment Ledger
Write-Host "`n7. Testing payment ledger..." -ForegroundColor Yellow
try {
    $ledgerResponse = Invoke-RestMethod -Uri "$baseUrl/payment-ledgers" -Method GET
    Write-Host "✅ Payment ledger retrieved successfully" -ForegroundColor Green
    Write-Host "Found $($ledgerResponse.data.Count) ledger entries" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to get payment ledger: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n🎉 Payment API testing completed!" -ForegroundColor Green
Write-Host "Payment ID for manual testing: $paymentId" -ForegroundColor Cyan
Write-Host "Order ID for manual testing: $orderId" -ForegroundColor Cyan
Write-Host "`n📝 Next Steps:" -ForegroundColor Yellow
Write-Host "1. Set up Stripe test keys in .env file" -ForegroundColor White
Write-Host "2. Use Stripe test cards for payment testing" -ForegroundColor White
Write-Host "3. Use Stripe CLI for webhook testing" -ForegroundColor White
Write-Host "4. Test with Stripe Elements or Checkout" -ForegroundColor White
