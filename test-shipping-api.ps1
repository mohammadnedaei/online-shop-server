# Test Shipping & Delivery API
Write-Host "Testing Shipping & Delivery API..." -ForegroundColor Green

# Test 1: Get shipping methods
Write-Host "`n1. Getting shipping methods..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "http://localhost:1337/api/shipping/methods" -Method GET
    Write-Host "✅ Shipping methods retrieved successfully" -ForegroundColor Green
    $response | ConvertTo-Json -Depth 3
} catch {
    Write-Host "❌ Error getting shipping methods: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 2: Calculate shipping rates
Write-Host "`n2. Calculating shipping rates..." -ForegroundColor Yellow
$rateRequest = @{
    origin = @{
        country = "US"
        region = "CA"
        postal_code = "90210"
    }
    destination = @{
        country = "US"
        region = "NY"
        postal_code = "10001"
    }
    weight = 2.5
    items = @(
        @{
            sku = "TEST-001"
            quantity = 1
            weight = 1.0
        }
    )
    currency = "USD"
} | ConvertTo-Json -Depth 3

try {
    $response = Invoke-RestMethod -Uri "http://localhost:1337/api/shipping/rates" -Method GET -Body $rateRequest -ContentType "application/json"
    Write-Host "✅ Shipping rates calculated successfully" -ForegroundColor Green
    $response | ConvertTo-Json -Depth 3
} catch {
    Write-Host "❌ Error calculating shipping rates: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: Create a test order first (if needed)
Write-Host "`n3. Creating test order for shipment..." -ForegroundColor Yellow
$orderRequest = @{
    order_number = "TEST-ORDER-$(Get-Date -Format 'yyyyMMddHHmmss')"
    buyer_id = "test-buyer-123"
    currency = "USD"
    totals = @{
        subtotal = 100.00
        tax = 8.00
        shipping = 15.00
        total = 123.00
    }
    billing_address = @{
        name = "Test User"
        street = "123 Test St"
        city = "Test City"
        region = "CA"
        postal_code = "90210"
        country = "US"
    }
    shipping_address = @{
        name = "Test User"
        street = "123 Test St"
        city = "Test City"
        region = "CA"
        postal_code = "90210"
        country = "US"
    }
} | ConvertTo-Json -Depth 3

try {
    $orderResponse = Invoke-RestMethod -Uri "http://localhost:1337/api/orders" -Method POST -Body $orderRequest -ContentType "application/json"
    Write-Host "✅ Test order created successfully" -ForegroundColor Green
    $orderId = $orderResponse.data.id
    Write-Host "Order ID: $orderId" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Error creating test order: $($_.Exception.Message)" -ForegroundColor Red
    $orderId = "test-order-id"  # Use fallback for testing
}

# Test 4: Create shipment for order
Write-Host "`n4. Creating shipment for order..." -ForegroundColor Yellow
$shipmentRequest = @{
    items = @(
        @{
            order_item_id = "test-item-1"
            quantity = 1
            sku = "TEST-001"
        }
    )
    shipping_method = @{
        code = "standard"
        name = "Standard Shipping"
        type = "flat"
        config = @{
            base_price = 15.00
            estimated_days = 3
        }
    }
    ship_from_warehouse = "warehouse-1"
    weight = @{
        value = 2.5
        unit = "kg"
    }
    dimensions = @{
        length = 30
        width = 20
        height = 10
        unit = "cm"
    }
} | ConvertTo-Json -Depth 3

try {
    $response = Invoke-RestMethod -Uri "http://localhost:1337/api/orders/$orderId/shipments" -Method POST -Body $shipmentRequest -ContentType "application/json"
    Write-Host "✅ Shipment created successfully" -ForegroundColor Green
    $shipmentId = $response.data.id
    Write-Host "Shipment ID: $shipmentId" -ForegroundColor Cyan
    $response | ConvertTo-Json -Depth 3
} catch {
    Write-Host "❌ Error creating shipment: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 5: Get shipments
Write-Host "`n5. Getting shipments..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "http://localhost:1337/api/shipments" -Method GET
    Write-Host "✅ Shipments retrieved successfully" -ForegroundColor Green
    $response | ConvertTo-Json -Depth 3
} catch {
    Write-Host "❌ Error getting shipments: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 6: Update shipment tracking (if shipment was created)
if ($shipmentId) {
    Write-Host "`n6. Updating shipment tracking..." -ForegroundColor Yellow
    $trackingRequest = @{
        tracking_number = "TRK$(Get-Random -Minimum 100000 -Maximum 999999)"
        status = "in_transit"
        carrier = "ups"
    } | ConvertTo-Json -Depth 3

    try {
        $response = Invoke-RestMethod -Uri "http://localhost:1337/api/shipments/$shipmentId/tracking" -Method PUT -Body $trackingRequest -ContentType "application/json"
        Write-Host "✅ Shipment tracking updated successfully" -ForegroundColor Green
        $response | ConvertTo-Json -Depth 3
    } catch {
        Write-Host "❌ Error updating shipment tracking: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Test 7: Mark shipment as delivered (if shipment was created)
if ($shipmentId) {
    Write-Host "`n7. Marking shipment as delivered..." -ForegroundColor Yellow
    $deliveredRequest = @{
        tracking_number = "TRK$(Get-Random -Minimum 100000 -Maximum 999999)"
        delivered_at = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
    } | ConvertTo-Json -Depth 3

    try {
        $response = Invoke-RestMethod -Uri "http://localhost:1337/api/shipments/$shipmentId/mark-delivered" -Method POST -Body $deliveredRequest -ContentType "application/json"
        Write-Host "✅ Shipment marked as delivered successfully" -ForegroundColor Green
        $response | ConvertTo-Json -Depth 3
    } catch {
        Write-Host "❌ Error marking shipment as delivered: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Test 8: Test carrier webhook (mock)
Write-Host "`n8. Testing carrier webhook..." -ForegroundColor Yellow
$webhookPayload = @{
    tracking_number = "TRK123456"
    status = "delivered"
    location = @{
        city = "New York"
        region = "NY"
        country = "US"
    }
    timestamp = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
} | ConvertTo-Json -Depth 3

try {
    $response = Invoke-RestMethod -Uri "http://localhost:1337/api/webhooks/carriers/ups" -Method POST -Body $webhookPayload -ContentType "application/json"
    Write-Host "✅ Carrier webhook processed successfully" -ForegroundColor Green
    $response | ConvertTo-Json -Depth 3
} catch {
    Write-Host "❌ Error processing carrier webhook: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n🎉 Shipping & Delivery API testing completed!" -ForegroundColor Green
