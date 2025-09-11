# Test Order API
Write-Host "Testing Order API..." -ForegroundColor Green

$baseUrl = "http://localhost:1337/api"
$orderId = $null

# Test 1: Create Order from Cart
Write-Host "`n1. Creating order from cart..." -ForegroundColor Yellow
try {
    # First, create a cart
    $createCartBody = @{
        session_id = "test-session-456"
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

        $addItemResponse = Invoke-RestMethod -Uri "$baseUrl/carts/$cartId/items" -Method PUT -Body $addItemBody -ContentType "application/json"
        Write-Host "✅ Item added to cart" -ForegroundColor Green
    }

    # Create order
    $createOrderBody = @{
        cart_id = $cartId
        buyer_id = "test-user-123"
        billing_address = @{
            first_name = "John"
            last_name = "Doe"
            address1 = "123 Main St"
            city = "New York"
            state = "NY"
            zip = "10001"
            country = "US"
            email = "john@example.com"
            phone = "+1234567890"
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
        shipping_method = @{
            name = "Standard Shipping"
            cost = 5.99
            estimated_days = 3
        }
    } | ConvertTo-Json

    $orderResponse = Invoke-RestMethod -Uri "$baseUrl/orders" -Method POST -Body $createOrderBody -ContentType "application/json"
    $orderId = $orderResponse.data.id
    Write-Host "✅ Order created successfully: $($orderResponse.data.order_number)" -ForegroundColor Green
    Write-Host "Order Status: $($orderResponse.data.status)" -ForegroundColor Green
    Write-Host "Total: $($orderResponse.data.totals.total)" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to create order: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $responseBody = $reader.ReadToEnd()
        Write-Host "Response: $responseBody" -ForegroundColor Red
    }
    exit 1
}

# Test 2: Get Order Details
Write-Host "`n2. Getting order details..." -ForegroundColor Yellow
try {
    $orderResponse = Invoke-RestMethod -Uri "$baseUrl/orders/$orderId" -Method GET
    Write-Host "✅ Order retrieved successfully" -ForegroundColor Green
    Write-Host "Order Number: $($orderResponse.data.order_number)" -ForegroundColor Green
    Write-Host "Status: $($orderResponse.data.status)" -ForegroundColor Green
    Write-Host "Items Count: $($orderResponse.data.items.Count)" -ForegroundColor Green
    Write-Host "Events Count: $($orderResponse.data.events.Count)" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to get order: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: Mark Order as Paid
Write-Host "`n3. Marking order as paid..." -ForegroundColor Yellow
try {
    $markPaidBody = @{
        payment_method = "credit_card"
        transaction_id = "txn_123456789"
    } | ConvertTo-Json

    $paidResponse = Invoke-RestMethod -Uri "$baseUrl/orders/$orderId/mark-paid" -Method POST -Body $markPaidBody -ContentType "application/json"
    Write-Host "✅ Order marked as paid successfully" -ForegroundColor Green
    Write-Host "Status: $($paidResponse.data.status)" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to mark order as paid: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 4: Fulfill Order
Write-Host "`n4. Fulfilling order..." -ForegroundColor Yellow
try {
    $fulfillBody = @{
        tracking_number = "1Z999AA1234567890"
        carrier = "UPS"
        notes = "Package shipped via UPS Ground"
    } | ConvertTo-Json

    $fulfillResponse = Invoke-RestMethod -Uri "$baseUrl/orders/$orderId/fulfill" -Method POST -Body $fulfillBody -ContentType "application/json"
    Write-Host "✅ Order fulfilled successfully" -ForegroundColor Green
    Write-Host "Status: $($fulfillResponse.data.status)" -ForegroundColor Green
    Write-Host "Tracking: $($fulfillResponse.data.tracking_number)" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to fulfill order: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 5: Generate Invoice
Write-Host "`n5. Generating invoice..." -ForegroundColor Yellow
try {
    $invoiceResponse = Invoke-RestMethod -Uri "$baseUrl/orders/$orderId/invoice" -Method GET
    Write-Host "✅ Invoice generated successfully" -ForegroundColor Green
    Write-Host "Invoice Number: $($invoiceResponse.data.invoice_number)" -ForegroundColor Green
    Write-Host "Order Number: $($invoiceResponse.data.order_number)" -ForegroundColor Green
    Write-Host "Total: $($invoiceResponse.data.totals.total)" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to generate invoice: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 6: Get Orders by Buyer
Write-Host "`n6. Getting orders by buyer..." -ForegroundColor Yellow
try {
    $ordersResponse = Invoke-RestMethod -Uri "$baseUrl/orders?buyer_id=test-user-123" -Method GET
    Write-Host "✅ Orders retrieved successfully" -ForegroundColor Green
    Write-Host "Found $($ordersResponse.data.Count) orders" -ForegroundColor Green
    foreach ($order in $ordersResponse.data) {
        Write-Host "  - $($order.order_number): $($order.status)" -ForegroundColor Cyan
    }
} catch {
    Write-Host "❌ Failed to get orders: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 7: Test Order Cancellation (create another order first)
Write-Host "`n7. Testing order cancellation..." -ForegroundColor Yellow
try {
    # Create another cart and order for cancellation test
    $createCart2Body = @{
        session_id = "test-session-789"
        currency = "USD"
    } | ConvertTo-Json

    $cart2Response = Invoke-RestMethod -Uri "$baseUrl/carts" -Method POST -Body $createCart2Body -ContentType "application/json"
    $cart2Id = $cart2Response.data.id

    # Add item to cart
    if ($productsResponse.data -and $productsResponse.data.Count -gt 0) {
        $product = $productsResponse.data[0]
        $addItem2Body = @{
            product_id = $product.id
            quantity = 1
        } | ConvertTo-Json

        Invoke-RestMethod -Uri "$baseUrl/carts/$cart2Id/items" -Method PUT -Body $addItem2Body -ContentType "application/json" | Out-Null
    }

    # Create order
    $createOrder2Body = @{
        cart_id = $cart2Id
        buyer_id = "test-user-456"
        billing_address = @{
            first_name = "Jane"
            last_name = "Smith"
            address1 = "456 Oak Ave"
            city = "Los Angeles"
            state = "CA"
            zip = "90210"
            country = "US"
            email = "jane@example.com"
        }
        shipping_address = @{
            first_name = "Jane"
            last_name = "Smith"
            address1 = "456 Oak Ave"
            city = "Los Angeles"
            state = "CA"
            zip = "90210"
            country = "US"
        }
    } | ConvertTo-Json

    $order2Response = Invoke-RestMethod -Uri "$baseUrl/orders" -Method POST -Body $createOrder2Body -ContentType "application/json"
    $order2Id = $order2Response.data.id

    # Cancel the order
    $cancelBody = @{
        reason = "Customer requested cancellation"
    } | ConvertTo-Json

    $cancelResponse = Invoke-RestMethod -Uri "$baseUrl/orders/$order2Id/cancel" -Method POST -Body $cancelBody -ContentType "application/json"
    Write-Host "✅ Order cancelled successfully" -ForegroundColor Green
    Write-Host "Status: $($cancelResponse.data.status)" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to cancel order: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n🎉 Order API testing completed!" -ForegroundColor Green
Write-Host "Main Order ID for manual testing: $orderId" -ForegroundColor Cyan
