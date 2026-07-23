# 🌐 Kanha Dental Shop — API Documentation

Base URL: `http://localhost:5000/api`

---

## 🔐 Authentication

All protected routes require JWT token in header:
```
Authorization: Bearer <token>
```

### Register New User
```http
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "9876543210"
}

Response (201):
{
  "success": true,
  "message": "Registration successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "_id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "avatar": "J"
  }
}
```

### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "admin@kanhadental.com",
  "password": "admin123"
}

Response (200):
{
  "success": true,
  "message": "Welcome back, Admin User!",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { ... }
}
```

### Get Current User
```http
GET /auth/me
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "message": "Profile fetched",
  "user": { ... }
}
```

### Update Profile
```http
PUT /auth/update-profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Name",
  "phone": "9999999999",
  "address": {
    "street": "123 Main St",
    "city": "Cuttack",
    "state": "Odisha",
    "pin": "753001"
  }
}
```

### Change Password
```http
PUT /auth/change-password
Authorization: Bearer <token>
Content-Type: application/json

{
  "currentPassword": "old123",
  "newPassword": "new123"
}
```

### Create Admin (SuperAdmin Only)
```http
POST /auth/create-admin
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "New Admin",
  "email": "newadmin@example.com",
  "password": "admin123",
  "phone": "9876543210",
  "role": "admin"  // or "superadmin"
}
```

---

## 📦 Products

### Get All Products (Public)
```http
GET /products?page=1&limit=20&category=handpieces&search=NSK&sort=price-asc

Query Parameters:
- page (default: 1)
- limit (default: 20)
- category (optional)
- brand (optional)
- search (optional)
- minPrice (optional)
- maxPrice (optional)
- sort (price-asc|price-desc|rating|discount|newest|featured)
- tag (optional)
- featured (true|false)

Response (200):
{
  "success": true,
  "message": "Products fetched",
  "data": [ ... ],
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 20,
    "totalPages": 5,
    "hasNext": true,
    "hasPrev": false
  }
}
```

### Get Single Product
```http
GET /products/:id

Response (200):
{
  "success": true,
  "product": {
    "_id": "...",
    "name": "ProGrip Handpiece",
    "brand": "NSK",
    "price": 4999,
    "mrp": 6500,
    "discount": 23,
    "stock": 45,
    "bulkPricing": [
      { "minQty": 10, "maxQty": 49, "price": 4500, "discount": 10 },
      { "minQty": 50, "maxQty": null, "price": 4000, "discount": 20 }
    ],
    "priceHistory": [ ... ]
  }
}
```

### Calculate Bulk Price
```http
GET /products/:id/calculate-price?qty=25

Response (200):
{
  "success": true,
  "productName": "ProGrip Handpiece",
  "quantity": 25,
  "basePrice": 4999,
  "unitPrice": 4500,
  "totalPrice": 112500,
  "tier": {
    "minQty": 10,
    "maxQty": 49,
    "discount": 10
  },
  "savings": 12475
}
```

### Get All Products (Admin)
```http
GET /products/admin/all?page=1&limit=50&search=gloves&category=disposables
Authorization: Bearer <token>
```

### Create Product (Admin)
```http
POST /products
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Nitrile Gloves Box",
  "brand": "Ansell",
  "category": "disposables",
  "price": 299,
  "mrp": 350,
  "stock": 500,
  "description": "Powder-free nitrile gloves",
  "image": "https://...",
  "specs": {
    "material": "Nitrile",
    "qty": "100 gloves"
  },
  "tags": ["bestseller"]
}

Response (201):
{
  "success": true,
  "message": "Product created successfully",
  "product": { ... }
}
```

### Bulk Create Products (Admin)
```http
POST /products/bulk
Authorization: Bearer <token>
Content-Type: application/json

{
  "products": [
    { "name": "Product 1", "brand": "Brand A", ... },
    { "name": "Product 2", "brand": "Brand B", ... }
  ]
}

Max: 500 products per request

Response (201):
{
  "success": true,
  "message": "15 products added",
  "inserted": 15,
  "products": [ ... ]
}
```

### Update Product (Admin)
```http
PUT /products/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Name",
  "price": 5499,
  "stock": 100
}
```

### Update Price (Admin) — Logs to History
```http
PATCH /products/:id/price
Authorization: Bearer <token>
Content-Type: application/json

{
  "price": 4799,
  "mrp": 6000,
  "note": "Seasonal discount"
}

Response (200):
{
  "success": true,
  "message": "Price updated successfully",
  "product": { ... },
  "priceHistory": [ ... ]
}
```

### Set Bulk Pricing (Admin) — NEW FEATURE
```http
PUT /products/:id/bulk-pricing
Authorization: Bearer <token>
Content-Type: application/json

{
  "tiers": [
    { "minQty": 10, "maxQty": 49, "price": 4500 },
    { "minQty": 50, "maxQty": 99, "price": 4200 },
    { "minQty": 100, "maxQty": null, "price": 3900 }
  ]
}

Response (200):
{
  "success": true,
  "message": "Bulk pricing updated",
  "product": { ... },
  "bulkPricing": [ ... ]  // Includes auto-calculated discount %
}
```

### Update Stock (Admin/Employee)
```http
PATCH /products/:id/stock
Authorization: Bearer <token>
Content-Type: application/json

{
  "stock": 50,
  "operation": "set"  // "set" | "add" | "subtract"
}
```

### Delete Product (Admin)
```http
DELETE /products/:id
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "message": "Product deleted"
}
```

### Get Price History (Admin)
```http
GET /products/:id/price-history
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "name": "ProGrip Handpiece",
  "priceHistory": [
    {
      "price": 4999,
      "mrp": 6500,
      "changedBy": { "name": "Admin User", "role": "admin" },
      "changedAt": "2024-01-15T10:30:00.000Z",
      "note": "Initial price"
    },
    ...
  ]
}
```

### Get Category Stats (Admin)
```http
GET /products/admin/category-stats
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "stats": [
    { "_id": "disposables", "count": 45, "totalStock": 5000, "avgPrice": 350 },
    ...
  ]
}
```

---

## 🛒 Orders

### Place Order
```http
POST /orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "items": [
    { "product": "productId1", "qty": 2 },
    { "product": "productId2", "qty": 5 }
  ],
  "address": {
    "name": "John Doe",
    "phone": "9876543210",
    "street": "123 Main St",
    "city": "Cuttack",
    "state": "Odisha",
    "pin": "753001"
  },
  "paymentMethod": "UPI"
}

Response (201):
{
  "success": true,
  "message": "Order placed successfully",
  "order": {
    "orderId": "ORD-12345678-123",
    "items": [ ... ],
    "subtotal": 10000,
    "gst": 1800,  // 18%
    "shipping": 150,  // Free if subtotal >= 2000
    "total": 11950,
    "status": "processing"
  }
}
```

### Get My Orders
```http
GET /orders/my
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "orders": [ ... ]
}
```

### Get All Orders (Admin)
```http
GET /orders?page=1&status=processing&paymentMethod=UPI&search=ORD-123
Authorization: Bearer <token>

Query Parameters:
- page, limit
- status (processing|confirmed|shipped|delivered|cancelled)
- paymentMethod (Cash|UPI|Card|COD)
- search (orderId, customerName, customerPhone)
- from, to (date range)
```

### Get Order Details
```http
GET /orders/:id
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "order": { ... }
}
```

### Update Order Status (Admin/Employee)
```http
PATCH /orders/:id/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "shipped"
}

Note: If status is "cancelled", stock is automatically restored
```

### Delete Order (SuperAdmin)
```http
DELETE /orders/:id
Authorization: Bearer <token>
```

---

## 👥 Users

### Get All Users (Admin)
```http
GET /users?role=employee&search=john&isActive=true
Authorization: Bearer <token>

Query Parameters:
- role (superadmin|admin|employee|user)
- search (name, email, phone)
- isActive (true|false)

Response (200):
{
  "success": true,
  "users": [ ... ]
}
```

### Get Employees (Admin)
```http
GET /users/employees
Authorization: Bearer <token>
```

### Get User Details (Admin)
```http
GET /users/:id
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "user": { ... },
  "stats": {
    "totalOrders": 15,
    "totalSpent": 45000
  }
}
```

### Create User (Admin)
```http
POST /users
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "New Employee",
  "email": "employee@example.com",
  "password": "emp123",
  "phone": "9876543210",
  "role": "employee",
  "department": "Sales",
  "salary": 25000,
  "joiningDate": "2024-01-01"
}
```

### Update User (Admin)
```http
PUT /users/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Name",
  "department": "Inventory",
  "salary": 30000
}
```

### Update User Role (SuperAdmin Only)
```http
PATCH /users/:id/role
Authorization: Bearer <token>
Content-Type: application/json

{
  "role": "admin"
}
```

### Toggle Active Status (Admin)
```http
PATCH /users/:id/toggle-active
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "message": "User activated",  // or "User deactivated"
  "user": { ... }
}
```

### Delete User (SuperAdmin)
```http
DELETE /users/:id
Authorization: Bearer <token>

Note: Cannot delete users with role "superadmin"
```

---

## 🕐 Attendance

### Check-In
```http
POST /attendance/check-in
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "message": "Checked in at 09:05",
  "record": {
    "user": "...",
    "date": "2024-01-15",
    "checkIn": "09:05",
    "status": "present"  // or "late" if after 9:15
  }
}
```

### Check-Out
```http
POST /attendance/check-out
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "message": "Checked out at 18:00",
  "record": { ... }
}
```

### Get My Attendance
```http
GET /attendance/my?month=1&year=2024
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "records": [ ... ]
}
```

### Get All Attendance (Admin)
```http
GET /attendance?date=2024-01-15&userId=...&month=1&year=2024
Authorization: Bearer <token>
```

### Mark Attendance (Admin)
```http
POST /attendance/mark
Authorization: Bearer <token>
Content-Type: application/json

{
  "userId": "...",
  "date": "2024-01-15",
  "checkIn": "09:00",
  "checkOut": "18:00",
  "status": "present"
}
```

### Get User Attendance Summary (Admin)
```http
GET /attendance/summary/:userId?month=1&year=2024
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "summary": {
    "present": 22,
    "late": 3,
    "absent": 1,
    "halfDay": 0,
    "total": 26,
    "records": [ ... ]
  }
}
```

---

## 📊 Reports (Admin)

### Get Summary
```http
GET /reports/summary?period=monthly
Authorization: Bearer <token>

Query Parameters:
- period (daily|weekly|monthly|yearly)
- from, to (custom date range)

Response (200):
{
  "success": true,
  "summary": {
    "revenue": 150000,
    "profit": 45000,
    "orders": 120,
    "revenueGrowth": 18.5,
    "avgOrderValue": 1250,
    "totalCustomers": 45,
    "totalProducts": 120,
    "lowStock": 8,
    "outOfStock": 2,
    "period": "monthly"
  }
}
```

### Get Chart Data
```http
GET /reports/chart?period=monthly
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "chartData": [
    { "_id": 1, "revenue": 12000, "orders": 15, "profit": 3600 },
    { "_id": 2, "revenue": 15000, "orders": 18, "profit": 4500 },
    ...
  ],
  "period": "monthly"
}
```

### Get Top Products
```http
GET /reports/top-products?limit=10
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "topProducts": [
    {
      "_id": "productId",
      "name": "ProGrip Handpiece",
      "brand": "NSK",
      "revenue": 45000,
      "units": 25,
      "orders": 18
    },
    ...
  ]
}
```

### Get Category Revenue
```http
GET /reports/category-revenue
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "categoryRevenue": [
    { "_id": "handpieces", "name": "handpieces", "revenue": 50000, "units": 120, "value": 35 },
    ...
  ]
}
```

---

## 💳 Billing (Walk-in)

### Create Bill
```http
POST /billing
Authorization: Bearer <token>
Content-Type: application/json

{
  "customerName": "Walk-in Customer",
  "customerPhone": "9876543210",
  "customerAddress": "Cuttack",
  "items": [
    { "productId": "...", "qty": 2 },
    { "productId": "...", "qty": 5 }
  ],
  "paymentMethod": "Cash"
}

Response (201):
{
  "success": true,
  "message": "Bill created & stock updated",
  "bill": {
    "orderId": "...",
    "invoiceNo": "INV-2024-123456",
    "customerName": "Walk-in Customer",
    "items": [ ... ],
    "total": 5000,
    "status": "delivered",
    "billedBy": { "name": "Admin User" }
  }
}
```

### Get Today's Bills
```http
GET /billing/today
Authorization: Bearer <token>

Response (200):
{
  "success": true,
  "bills": [ ... ],
  "count": 15,
  "totalRevenue": 75000
}
```

### Get Bill Details
```http
GET /billing/:id
Authorization: Bearer <token>
```

---

## 🔍 Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Validation error",
  "errors": {
    "email": "Email is required",
    "password": "Password must be at least 6 characters"
  }
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Not authorized, token failed"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "Only superadmin can perform this action"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Resource not found"
}
```

### 500 Server Error
```json
{
  "success": false,
  "message": "Internal server error"
}
```

---

## 📝 Notes

- All timestamps are in ISO 8601 format
- Prices are in INR (₹)
- GST is calculated at 18%
- Shipping is ₹150, free above ₹2000 subtotal
- JWT tokens expire in 7 days (configurable)
- Max bulk upload: 500 products per request
- Pagination default: 20 items per page
- Search is case-insensitive
- Soft deletes set `isActive: false`

---

**API Version:** 1.0.0  
**Last Updated:** 2024
