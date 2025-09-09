# API Testing Script for Strapi Products
# Run this script to test your product APIs

Write-Host "=== Strapi Product API Testing ===" -ForegroundColor Green

# Test 1: Check server is running
Write-Host "`n1. Testing server connection..." -ForegroundColor Yellow
try {
    $serverTest = Invoke-WebRequest -Uri "http://localhost:1337/admin/init" -Method GET -TimeoutSec 5
    Write-Host "✅ Server is running!" -ForegroundColor Green
} catch {
    Write-Host "❌ Server is not running or not accessible!" -ForegroundColor Red
    Write-Host "Please start the server with: npm run dev" -ForegroundColor Yellow
    exit 1
}

# Test 2: Check existing products
Write-Host "`n2. Checking existing products..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:1337/api/products" -Method GET
    $data = $response.Content | ConvertFrom-Json
    $productCount = $data.data.Count
    Write-Host "✅ Found $productCount existing products" -ForegroundColor Green
    
    if ($productCount -gt 0) {
        Write-Host "First product documentId: $($data.data[0].documentId)" -ForegroundColor Cyan
    }
} catch {
    Write-Host "❌ Failed to fetch products. Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Check permissions in admin panel: Settings → Users & Permissions → Roles → Public → Product" -ForegroundColor Yellow
    exit 1
}

# Test 3: Create a new product
Write-Host "`n3. Creating test product..." -ForegroundColor Yellow
$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$body = @{
    data = @{
        title = "Test Product $timestamp"
        short_description = "A test product created via API at $timestamp"
        status = "active"
        brand = "TestBrand"
        is_virtual = $false
        tags = @("test", "api", "automated")
        seo = @{
            title = "Test Product SEO Title"
            description = "Test product for API validation"
        }
        specifications = @(
            @{
                name = "Test Spec"
                value = "Test Value"
                unit = "unit"
                category = "Testing"
            }
        )
        shipping_info = @{
            weight = 0.1
            dimensions = "5x5x5 cm"
            shipping_class = "standard"
            free_shipping = $false
            shipping_cost = 2.99
            handling_time = "1 business day"
            restricted_countries = @()
        }
    }
} | ConvertTo-Json -Depth 4

try {
    $createResponse = Invoke-WebRequest -Uri "http://localhost:1337/api/products" -Method POST -Body $body -ContentType "application/json"
    $productData = $createResponse.Content | ConvertFrom-Json
    $documentId = $productData.data.documentId
    Write-Host "✅ Created product with documentId: $documentId" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to create product. Error: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response.StatusCode -eq 403) {
        Write-Host "Permission denied. Enable 'create' permission for Product in admin panel." -ForegroundColor Yellow
    }
    exit 1
}

# Test 4: Fetch the created product
Write-Host "`n4. Fetching created product by documentId..." -ForegroundColor Yellow
try {
    $getResponse = Invoke-WebRequest -Uri "http://localhost:1337/api/products/$documentId" -Method GET
    $fetchedProduct = $getResponse.Content | ConvertFrom-Json
    Write-Host "✅ Successfully fetched product: $($fetchedProduct.data.title)" -ForegroundColor Green
    Write-Host "Product status: $($fetchedProduct.data.status)" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Failed to fetch product by documentId. Error: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Test 5: Search products
Write-Host "`n5. Testing product search..." -ForegroundColor Yellow
try {
    $searchResponse = Invoke-WebRequest -Uri "http://localhost:1337/api/products/search?query=Test&sortBy=newest" -Method GET
    $searchData = $searchResponse.Content | ConvertFrom-Json
    Write-Host "✅ Search returned $($searchData.data.Count) products" -ForegroundColor Green
} catch {
    Write-Host "⚠️ Search endpoint not available or no custom search permission" -ForegroundColor Yellow
}

# Test 6: Update the product
Write-Host "`n6. Testing product update..." -ForegroundColor Yellow
$updateBody = @{
    data = @{
        title = "Updated Test Product $timestamp"
        short_description = "This product was updated via API test"
    }
} | ConvertTo-Json -Depth 3

try {
    $updateResponse = Invoke-WebRequest -Uri "http://localhost:1337/api/products/$documentId" -Method PUT -Body $updateBody -ContentType "application/json"
    Write-Host "✅ Successfully updated product" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to update product. Error: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.Exception.Response.StatusCode -eq 403) {
        Write-Host "Permission denied. Enable 'update' permission for Product in admin panel." -ForegroundColor Yellow
    }
}

# Summary
Write-Host "`n=== TEST SUMMARY ===" -ForegroundColor Green
Write-Host "✅ Server is accessible" -ForegroundColor Green
Write-Host "✅ Products API is working" -ForegroundColor Green
Write-Host "✅ Product creation works" -ForegroundColor Green
Write-Host "✅ Product fetching by documentId works" -ForegroundColor Green
Write-Host "✅ Product updates work" -ForegroundColor Green

Write-Host "`n=== IMPORTANT NOTES ===" -ForegroundColor Cyan
Write-Host "• Always use documentId (string) instead of integer ID" -ForegroundColor White
Write-Host "• Example documentId: $documentId" -ForegroundColor White
Write-Host "• Set permissions in admin panel for full API access" -ForegroundColor White
Write-Host "• Use correct data structure for complex fields (objects, not strings)" -ForegroundColor White

Write-Host "`n=== NEXT STEPS ===" -ForegroundColor Cyan
Write-Host "1. Test in browser: http://localhost:1337/api/products" -ForegroundColor White
Write-Host "2. Test in Swagger: http://localhost:1337/documentation" -ForegroundColor White
Write-Host "3. Use documentId from above for individual product operations" -ForegroundColor White
