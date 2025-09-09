# Complete API Testing Guide

## Step 1: Set Permissions First

**CRITICAL**: Before testing any API, you MUST set permissions in the Strapi admin panel:

1. Go to `http://localhost:1337/admin`
2. Navigate to: **Settings → Users & Permissions Plugin → Roles**
3. Click on **"Public"** role
4. Scroll to **"Product"** section and enable:
   - ✅ `find`
   - ✅ `findOne` 
   - ✅ `create`
   - ✅ `update`
   - ✅ `delete`
   - ✅ `search` (for custom endpoints)
5. **Save**

## Step 2: Understanding Strapi v5 IDs

Strapi v5 uses **document IDs** (strings) instead of integer IDs:
- ❌ Wrong: `/api/products/8` 
- ✅ Correct: `/api/products/abc123def456ghi789`

## Step 3: Test API Endpoints

### 1. Check if products exist
```bash
GET http://localhost:1337/api/products
```

**PowerShell command:**
```powershell
Invoke-WebRequest -Uri "http://localhost:1337/api/products" -Method GET
```

**Expected Response (if empty):**
```json
{
  "data": [],
  "meta": {
    "pagination": {
      "page": 1,
      "pageSize": 25,
      "pageCount": 0,
      "total": 0
    }
  }
}
```

### 2. Create a test product
```bash
POST http://localhost:1337/api/products
Content-Type: application/json

{
  "data": {
    "title": "Test Product",
    "short_description": "A simple test product",
    "status": "active",
    "brand": "TestBrand",
    "is_virtual": false
  }
}
```

**PowerShell command:**
```powershell
$body = @{
  data = @{
    title = "Test Product"
    short_description = "A simple test product"
    status = "active"
    brand = "TestBrand"
    is_virtual = $false
  }
} | ConvertTo-Json -Depth 3

Invoke-WebRequest -Uri "http://localhost:1337/api/products" -Method POST -Body $body -ContentType "application/json"
```

**Expected Response:**
```json
{
  "data": {
    "id": 1,
    "documentId": "abc123def456ghi789",
    "title": "Test Product",
    "short_description": "A simple test product",
    "status": "active",
    "brand": "TestBrand",
    "is_virtual": false,
    "createdAt": "2025-09-08T14:30:00.000Z",
    "updatedAt": "2025-09-08T14:30:00.000Z"
  }
}
```

### 3. Get product by correct document ID
After creating a product, use the `documentId` from the response:

```bash
GET http://localhost:1337/api/products/abc123def456ghi789
```

**PowerShell command:**
```powershell
# Replace 'abc123def456ghi789' with actual documentId from step 2
Invoke-WebRequest -Uri "http://localhost:1337/api/products/abc123def456ghi789" -Method GET
```

## Step 4: Advanced Testing Examples

### Complete Product Creation
```json
{
  "data": {
    "title": "Smart Air Quality Monitor",
    "slug": "smart-air-quality-monitor", 
    "short_description": "Track indoor air quality with real-time data",
    "long_description": "Advanced IoT device for monitoring air quality",
    "highlights": ["Real-time monitoring", "Mobile alerts", "Wi-Fi enabled"],
    "status": "active",
    "visibility": {
      "public": true,
      "search_visible": true
    },
    "is_virtual": false,
    "brand": "EnviroPi",
    "tags": ["air quality", "IoT", "smart home"],
    "seo": {
      "title": "Smart Air Quality Monitor",
      "description": "Monitor your air quality in real-time"
    },
    "external_ids": {
      "sku": "ENV-PI-2025"
    },
    "specifications": [
      {
        "name": "Sensor Type",
        "value": "BME680",
        "unit": "",
        "category": "Hardware"
      }
    ],
    "shipping_info": {
      "weight": 0.3,
      "dimensions": "10x6x3 cm",
      "shipping_class": "standard",
      "free_shipping": false,
      "shipping_cost": 5.99,
      "handling_time": "1-2 business days",
      "restricted_countries": []
    }
  }
}
```

### Search Products
```bash
GET http://localhost:1337/api/products/search?query=monitor&sortBy=newest
```

### Update Product
```bash
PUT http://localhost:1337/api/products/{documentId}
Content-Type: application/json

{
  "data": {
    "title": "Updated Product Title",
    "status": "active"
  }
}
```

## Step 5: Troubleshooting

### Issue: 403 Forbidden
- **Solution**: Set permissions in admin panel (Step 1)

### Issue: 404 Not Found
- **Cause**: Using wrong ID format or product doesn't exist
- **Solution**: Use `documentId`, not integer ID

### Issue: 400 Bad Request
- **Cause**: Invalid data structure
- **Solution**: Check required fields and data types

### Issue: 500 Internal Server Error  
- **Solution**: Check server logs for detailed error

## Step 6: Using Swagger UI

1. Go to `http://localhost:1337/documentation`
2. Use the interactive interface
3. Remember to use `documentId` for GET operations

## Quick Test Script

Create this PowerShell script to test everything:

```powershell
# test-api.ps1

# 1. Check if products exist
Write-Host "1. Checking existing products..."
$response = Invoke-WebRequest -Uri "http://localhost:1337/api/products" -Method GET
Write-Host $response.Content

# 2. Create a test product
Write-Host "`n2. Creating test product..."
$body = @{
  data = @{
    title = "Test Product $(Get-Date -Format 'yyyyMMdd-HHmmss')"
    short_description = "A test product created via API"
    status = "active"
    brand = "TestBrand"
    is_virtual = $false
  }
} | ConvertTo-Json -Depth 3

$createResponse = Invoke-WebRequest -Uri "http://localhost:1337/api/products" -Method POST -Body $body -ContentType "application/json"
$productData = $createResponse.Content | ConvertFrom-Json
$documentId = $productData.data.documentId

Write-Host "Created product with documentId: $documentId"

# 3. Get the created product
Write-Host "`n3. Fetching created product..."
$getResponse = Invoke-WebRequest -Uri "http://localhost:1337/api/products/$documentId" -Method GET
Write-Host $getResponse.Content
```

Run with: `.\test-api.ps1`
