# Test Cart & Checkout API
Write-Host "Testing Cart & Checkout API..." -ForegroundColor Green

$baseUrl = "http://localhost:1337/api"
$cartId = $null

# Test 1: Create Cart
Write-Host "`n1. Creating cart..." -ForegroundColor Yellow
try {
    $createCartBody = @{
        session_id = "test-session-123"
        currency = "USD"
    } | ConvertTo-Json

    $createResponse = Invoke-RestMethod -Uri "$baseUrl/carts" -Method POST -Body $createCartBody -ContentType "application/json"
    $cartId = $createResponse.data.id
    Write-Host "✅ Cart created successfully: $cartId" -ForegroundColor Green
    Write-Host "Cart Status: $($createResponse.data.status)" -ForegroundColor Green
    Write-Host "Currency: $($createResponse.data.currency)" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to create cart: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Test 2: Get Cart Details
Write-Host "`n2. Getting cart details..." -ForegroundColor Yellow
try {
    $cartResponse = Invoke-RestMethod -Uri "$baseUrl/carts/$cartId" -Method GET
    Write-Host "✅ Cart retrieved successfully" -ForegroundColor Green
    Write-Host "Items count: $($cartResponse.data.items.Count)" -ForegroundColor Green
    Write-Host "Total: $($cartResponse.data.totals.total)" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to get cart: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: Add Item to Cart (assuming we have products)
Write-Host "`n3. Adding item to cart..." -ForegroundColor Yellow
try {
    # First, let's get a product to add
    $productsResponse = Invoke-RestMethod -Uri "$baseUrl/products" -Method GET
    if ($productsResponse.data -and $productsResponse.data.Count -gt 0) {
        $product = $productsResponse.data[0]
        Write-Host "Using product: $($product.attributes.name)" -ForegroundColor Cyan
        
        $addItemBody = @{
            product_id = $product.id
            quantity = 2
            attributes = @{
                gift_wrap = $true
            }
        } | ConvertTo-Json

        $addItemResponse = Invoke-RestMethod -Uri "$baseUrl/carts/$cartId/items" -Method PUT -Body $addItemBody -ContentType "application/json"
        Write-Host "✅ Item added successfully" -ForegroundColor Green
        Write-Host "Item ID: $($addItemResponse.data.id)" -ForegroundColor Green
        Write-Host "Quantity: $($addItemResponse.data.quantity)" -ForegroundColor Green
        Write-Host "Price: $($addItemResponse.data.price)" -ForegroundColor Green
    } else {
        Write-Host "⚠️ No products found, skipping add item test" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Failed to add item: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 4: Apply Coupon
Write-Host "`n4. Applying coupon..." -ForegroundColor Yellow
try {
    $couponBody = @{
        coupon_code = "SAVE10"
    } | ConvertTo-Json

    $couponResponse = Invoke-RestMethod -Uri "$baseUrl/carts/$cartId/apply-coupon" -Method POST -Body $couponBody -ContentType "application/json"
    Write-Host "✅ Coupon applied successfully" -ForegroundColor Green
    Write-Host "Coupon Code: $($couponResponse.data.coupon_code)" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to apply coupon: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 5: Get Updated Cart
Write-Host "`n5. Getting updated cart..." -ForegroundColor Yellow
try {
    $updatedCartResponse = Invoke-RestMethod -Uri "$baseUrl/carts/$cartId" -Method GET
    Write-Host "✅ Updated cart retrieved" -ForegroundColor Green
    Write-Host "Items count: $($updatedCartResponse.data.items.Count)" -ForegroundColor Green
    Write-Host "Subtotal: $($updatedCartResponse.data.totals.subtotal)" -ForegroundColor Green
    Write-Host "Discount: $($updatedCartResponse.data.totals.discount)" -ForegroundColor Green
    Write-Host "Total: $($updatedCartResponse.data.totals.total)" -ForegroundColor Green
    Write-Host "Coupon Codes: $($updatedCartResponse.data.coupon_codes -join ', ')" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to get updated cart: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 6: Test Checkout (this will likely fail without proper payment setup)
Write-Host "`n6. Testing checkout..." -ForegroundColor Yellow
try {
    $checkoutBody = @{
        payment_method = @{
            type = "credit_card"
            token = "test-token"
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
        billing_address = @{
            first_name = "John"
            last_name = "Doe"
            address1 = "123 Main St"
            city = "New York"
            state = "NY"
            zip = "10001"
            country = "US"
        }
    } | ConvertTo-Json

    $checkoutResponse = Invoke-RestMethod -Uri "$baseUrl/carts/$cartId/checkout" -Method POST -Body $checkoutBody -ContentType "application/json"
    Write-Host "✅ Checkout completed successfully" -ForegroundColor Green
    Write-Host "Status: $($checkoutResponse.data.status)" -ForegroundColor Green
    Write-Host "Reservations: $($checkoutResponse.data.reservations.Count)" -ForegroundColor Green
} catch {
    Write-Host "❌ Checkout failed (expected without payment setup): $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n🎉 Cart API testing completed!" -ForegroundColor Green
Write-Host "Cart ID for manual testing: $cartId" -ForegroundColor Cyan
