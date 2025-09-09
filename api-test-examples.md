# API Test Examples for Products

## Basic Product Creation (Minimal Required Fields)

### POST /api/products
```json
{
  "data": {
    "title": "Basic Test Product",
    "short_description": "A simple test product",
    "status": "draft",
    "brand": "TestBrand",
    "is_virtual": false
  }
}
```

## Complete Product Creation

### POST /api/products
```json
{
  "data": {
    "title": "Smart Air Quality Monitor",
    "slug": "smart-air-quality-monitor",
    "short_description": "Track indoor air quality with real-time data and alerts.",
    "long_description": "This compact device uses a Raspberry Pi and environmental sensors to monitor PM2.5, CO2, temperature, and humidity.",
    "highlights": ["Real-time dashboard", "Mobile alerts", "Customizable thresholds"],
    "status": "active",
    "visibility": {
      "public": true,
      "search_visible": true
    },
    "is_virtual": false,
    "brand": "EnviroPi",
    "tags": ["air quality", "smart home", "IoT"],
    "seo": {
      "title": "Smart Air Quality Monitor",
      "description": "Track indoor air quality with real-time monitoring",
      "keywords": "air quality, monitor, smart home"
    },
    "external_ids": {
      "sku": "ENV-PI-2025"
    },
    "attributes_schema": {
      "sensor_type": "BME680",
      "connectivity": "Wi-Fi"
    },
    "metadata": {
      "created_by": "api_test"
    },
    "revision": 1,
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

## Testing Other Endpoints

### 1. Get All Products
**GET** `/api/products`

### 2. Get Single Product
**GET** `/api/products/{product_id}`

### 3. Search Products
**GET** `/api/products/search?query=monitor&brand=EnviroPi&sortBy=newest`

### 4. Update Product
**PUT** `/api/products/{product_id}`
```json
{
  "data": {
    "title": "Updated Smart Air Quality Monitor",
    "status": "active"
  }
}
```

### 5. Delete Product
**DELETE** `/api/products/{product_id}`

## Common Issues and Solutions

### Issue: 403 Forbidden
**Solution**: Set permissions in Admin Panel (Settings → Users & Permissions → Roles → Public → Product)

### Issue: 400 Bad Request - Validation Error
**Solutions**:
- Ensure required fields are provided: `title`, `status`
- Check data types match schema
- JSON fields should be objects, not strings
- Arrays should be arrays, not strings

### Issue: 500 Internal Server Error
**Solutions**:
- Check server logs for detailed error
- Ensure related entities exist before referencing them
- Validate JSON structure in complex fields

## Authentication (If Required)

If you need authentication, first get a JWT token:

### POST /api/auth/local
```json
{
  "identifier": "your_email@example.com",
  "password": "your_password"
}
```

Then use the token in headers:
```
Authorization: Bearer your_jwt_token_here
```

## cURL Examples

### Create Product
```bash
curl -X POST http://localhost:1337/api/products \
  -H "Content-Type: application/json" \
  -d '{
    "data": {
      "title": "Test Product",
      "short_description": "A test product",
      "status": "draft",
      "brand": "TestBrand",
      "is_virtual": false
    }
  }'
```

### Get Products
```bash
curl -X GET http://localhost:1337/api/products
```

### Search Products
```bash
curl -X GET "http://localhost:1337/api/products/search?query=monitor&sortBy=newest"
```
