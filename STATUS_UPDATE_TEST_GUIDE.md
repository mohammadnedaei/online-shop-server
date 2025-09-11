# 🧪 Product Status Update Test Guide

## ✅ What We Fixed

1. **Schema Configuration**: Made status field properly configurable in admin panel
2. **Controller Methods**: Added `updateStatus` and `getByStatus` methods
3. **Custom Routes**: Added API endpoints for status management
4. **Admin Configuration**: Disabled preview to fix 404 errors
5. **Service Methods**: Added status update service methods

## 🚀 New API Endpoints

### Update Product Status
```bash
PUT /api/products/{id}/status
Content-Type: application/json

{
  "status": "active"  // draft, active, inactive, archived, published
}
```

### Get Products by Status
```bash
GET /api/products/by-status?status=active
```

## 🧪 Testing Steps

### 1. **Restart Your Server**
```bash
cd online-shop-server
npm run build
npm run develop
```

### 2. **Test in Admin Panel**
1. Go to `http://localhost:1337/admin`
2. **Content Manager** → **Product**
3. Click on any product to edit
4. **Look for "Status" dropdown** - it should now be visible and editable
5. Change status from `draft` to `active`
6. **Save** - should work without 404 errors

### 3. **Test API Endpoints**

#### Test Status Update
```bash
# Update product status to active
curl -X PUT "http://localhost:1337/api/products/quzzf60wgjh31rnnnkg4tk53/status" \
  -H "Content-Type: application/json" \
  -d '{"status": "active"}'
```

#### Test Get by Status
```bash
# Get all active products
curl "http://localhost:1337/api/products/by-status?status=active"

# Get all draft products
curl "http://localhost:1337/api/products/by-status?status=draft"
```

#### Test Regular Product List
```bash
# Get all products (should show status field)
curl "http://localhost:1337/api/products"
```

### 4. **Expected Results**

✅ **Admin Panel**: Status dropdown should be visible and editable  
✅ **No 404 Errors**: Status updates should work without preview URL errors  
✅ **API Responses**: Should include proper status field  
✅ **Status Filtering**: Should be able to filter products by status  

## 🔧 Troubleshooting

### If Status Field Still Not Visible in Admin:
1. **Clear browser cache**
2. **Hard refresh** (Ctrl+F5 or Cmd+Shift+R)
3. **Check browser console** for errors
4. **Restart server** completely

### If API Returns 404:
1. **Check server logs** for errors
2. **Verify routes** are properly registered
3. **Test with documentId** instead of numeric ID

### If Status Updates Don't Persist:
1. **Check database** directly
2. **Verify permissions** in Strapi admin
3. **Check for validation errors**

## 📊 Status Values

| Status | Description | Visibility |
|--------|-------------|------------|
| `draft` | Not published (default) | Admin only |
| `active` | Live and visible | Public |
| `inactive` | Hidden but not deleted | Admin only |
| `archived` | Discontinued | Admin only |
| `published` | Published and visible | Public |

## 🎯 Success Indicators

- ✅ Status dropdown appears in admin panel
- ✅ No 404 errors when changing status
- ✅ API endpoints respond correctly
- ✅ Status changes persist in database
- ✅ Products can be filtered by status

Your product status management should now work perfectly! 🚀
