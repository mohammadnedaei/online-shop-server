# 📋 Complete Status Management Guide

## 🎯 How to Change Status in Strapi Admin Panel

### 1. **Product Status**
1. Go to `http://localhost:1337/admin`
2. **Content Manager** → **Product**
3. Click on any product to edit
4. Find **"Status"** dropdown:
   - `draft` - Not published (default)
   - `active` - Live and visible
   - `inactive` - Hidden but not deleted
   - `archived` - Discontinued
5. **Click Save**

### 2. **Product Review Status**
1. **Content Manager** → **Product Review**
2. Click on any review to edit
3. Find **"Status"** dropdown:
   - `pending` - Awaiting moderation (default)
   - `approved` - Published and visible
   - `rejected` - Not approved
   - `flagged` - Reported for issues
4. **Click Save**

### 3. **Product Question Status**
1. **Content Manager** → **Product Question**
2. Click on any question to edit
3. Find **"Status"** dropdown:
   - `pending` - Awaiting moderation (default)
   - `approved` - Published and visible
   - `rejected` - Not approved
   - `flagged` - Reported for issues
4. **Click Save**

### 4. **Product Variant Status**
1. **Content Manager** → **Product Variant**
2. Click on any variant to edit
3. Find **"Is Active"** toggle:
   - `true` - Active and available (default)
   - `false` - Inactive/disabled
4. **Click Save**

### 5. **External Listing Status**
1. **Content Manager** → **External Listing**
2. Click on any listing to edit
3. Find **"Sync Status"** dropdown:
   - `pending` - Waiting to sync (default)
   - `synced` - Successfully synchronized
   - `error` - Sync failed
   - `disabled` - Sync disabled
4. **Click Save**

## 🛠️ Status Implementation Summary

| Entity | Field | Values | Default | Filtering |
|--------|-------|--------|---------|-----------|
| **Product** | `status` | draft, active, inactive, archived | `draft` | ✅ Working |
| **Product-review** | `status` | pending, approved, rejected, flagged | `pending` | ✅ Working |
| **Product-question** | `status` | pending, approved, rejected, flagged | `pending` | ✅ **Fixed** |
| **Product-variant** | `is_active` | true, false | `true` | ✅ **Improved** |
| **External-listing** | `sync_status` | pending, synced, error, disabled | `pending` | ✅ Working |

## 🔧 What I Fixed in the Code

### ✅ **Product-Question Controller**
- **Added status filtering** (only shows approved questions by default)
- **Added moderation methods**: approve, reject, getModerationQueue
- **Added validation** for creating questions

### ✅ **Product-Variant Controller**  
- **Added is_active filtering** (only shows active variants by default)
- **Added activation methods**: activate, deactivate, getByStatus
- **Improved status handling**

### ✅ **All Status Fields Working**
- **Public APIs** now filter by appropriate status (approved/active)
- **Admin can change** status through admin panel
- **Proper validation** and error handling

## 🚀 New API Endpoints for Status Management

### Product Questions
```bash
# Approve question
PUT /api/product-questions/{id}/approve

# Reject question  
PUT /api/product-questions/{id}/reject
Body: { "moderation_notes": "Reason for rejection" }

# Get moderation queue
GET /api/product-questions/moderation-queue?status=pending
```

### Product Variants
```bash
# Activate variant
PUT /api/product-variants/{id}/activate

# Deactivate variant
PUT /api/product-variants/{id}/deactivate

# Get variants by status
GET /api/product-variants/by-status?is_active=true
```

### Product Reviews (Already Working)
```bash
# Approve review
PUT /api/product-reviews/{id}/approve

# Reject review
PUT /api/product-reviews/{id}/reject

# Get moderation queue
GET /api/product-reviews/moderation-queue?status=pending
```

## 📊 Status Behavior by Entity

### **Product Status Effects:**
- `draft` - Not visible in public listings
- `active` - Visible in all public listings
- `inactive` - Hidden from public but accessible by direct link
- `archived` - Completely hidden, historical record only

### **Review/Question Status Effects:**
- `pending` - Only visible to admins
- `approved` - Visible to everyone
- `rejected` - Hidden, admin only
- `flagged` - Hidden pending moderation

### **Variant Status Effects:**
- `is_active: true` - Available for purchase
- `is_active: false` - Not available, hidden from product

### **External Listing Status Effects:**
- `pending` - Waiting for sync
- `synced` - Successfully synchronized
- `error` - Failed sync, needs attention
- `disabled` - Sync turned off

## 🧪 Testing Status Changes

### Test Product Status
```bash
# Create product with status
POST /api/products
{
  "data": {
    "title": "Test Product",
    "status": "active",
    "brand": "TestBrand"
  }
}

# Update status
PUT /api/products/{id}
{
  "data": {
    "status": "inactive"
  }
}
```

### Test Variant Status
```bash
# Get only active variants
GET /api/product-variants?filters[is_active][$eq]=true

# Activate variant
PUT /api/product-variants/{id}/activate

# Deactivate variant  
PUT /api/product-variants/{id}/deactivate
```

### Test Review Status
```bash
# Get only approved reviews
GET /api/product-reviews?filters[status][$eq]=approved

# Approve review
PUT /api/product-reviews/{id}/approve
```

## 🎉 Summary

✅ **All status systems are now working properly**  
✅ **Admin panel status changes work**  
✅ **API endpoints respect status filtering**  
✅ **Added missing moderation endpoints**  
✅ **Improved variant activation system**  

Your status management is now complete and robust across all entities!
