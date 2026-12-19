# Coffee Management System — Backend API

A complete, modular REST API backend for a coffee shop management system, built with:

- Node.js + Express.js
- MySQL + Sequelize ORM
- JWT authentication + bcrypt password hashing
- Multer (product image uploads)
- Role- and permission-based authorization (Admin / Staff)
- Guest customer ordering (no login required)

---

## 1. Project Structure

```
backend/
├── src/
│   ├── config/database.js        # Sequelize connection
│   ├── models/                   # Sequelize models + associations (index.js)
│   ├── controllers/               # Request handlers
│   ├── routes/                    # Express routers
│   ├── middleware/                # auth, permissions, upload, error handling
│   ├── services/                  # Business logic (orders, cart, payments, reports...)
│   ├── validators/                # Lightweight request validation
│   ├── utils/                     # jwt, response helpers, generators, permissions list
│   └── seeders/seed.js            # Admin/Staff/sample data seeder
├── uploads/products/              # Uploaded product images (served at /uploads/products/...)
├── .env.example
├── server.js
└── package.json
```

---

## 2. Install Dependencies

From inside the `backend/` folder:

```bash
npm install
```

---

## 3. Create the MySQL Database

Log into MySQL and create an empty database:

```sql
CREATE DATABASE coffee_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

(You can name it whatever you like — just match it in `.env`.)

---

## 4. Configure `.env`

Copy the example file and fill in your own values:

```bash
cp .env.example .env
```

```env
PORT=5000
NODE_ENV=development

DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=coffee_management
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_DIALECT=mysql

JWT_SECRET=change_this_to_a_long_random_secret_key
JWT_EXPIRES_IN=7d

GUEST_TOKEN_SECRET=change_this_to_a_long_random_guest_secret

UPLOAD_DIR=uploads
MAX_FILE_SIZE_MB=5

CLIENT_URL=http://localhost:3000
```

---

## 5. Run Migrations / Sync the Database

This project uses `sequelize.sync()` (called automatically on server start in `server.js`) rather than a separate migrations step, so tables are created automatically the first time you run the server:

```bash
npm start
```

You should see:

```
✅ Database connection established successfully.
✅ Database synced.
🚀 Coffee Management API running on http://localhost:5000
```

> For a production setup, swap `sequelize.sync()` for proper `sequelize-cli` migrations so schema changes are versioned.

---

## 6. Seed Admin, Staff, and Sample Data

In a separate terminal (server can be running or stopped):

```bash
npm run seed
```

This creates:

- **Admin** — `admin@coffee.com` / `Admin123!` (all permissions)
- **Staff** — `staff@coffee.com` / `Staff123!` (limited permissions: view products, manage orders, view/create customers, view/create payments)
- 4 sample categories, 10 sample coffee/pastry/tea products, and 8 tables (`T1`–`T8`)

The seeder is idempotent (`findOrCreate`), so it's safe to run more than once.

---

## 7. Start the Server

```bash
npm start        # production-style start
npm run dev       # with nodemon, auto-restarts on file changes
```

The API is available at `http://localhost:5000/api`.

Health check: `GET http://localhost:5000/api/health`

---

## 8. Authentication & Roles

### Admin & Staff (JWT)

1. `POST /api/auth/login` with email/password → returns `{ user, token }`.
2. Send `Authorization: Bearer <token>` on every protected request.
3. **Admin** automatically passes every `requirePermission()` check.
4. **Staff** must have the specific permission assigned (see `PUT /api/users/:id/permissions`).

### Customers (guest / no login)

Public ordering routes (`/api/cart/*`, `POST /api/orders`, `POST /api/payments`, and the "check my order" routes) use a **guest token** instead of a JWT:

1. On the first request to any of these routes, if you don't send an `x-guest-token` header, the server creates a new guest `Customer` and returns the token in the **`x-guest-token` response header**.
2. Store that token on the client (e.g. `localStorage`) and send it back as `x-guest-token` on every subsequent request so cart/order/payment state stays tied to the same guest customer.

---

## 9. Permission List

```
product_view, product_create, product_update, product_delete
category_view, category_create, category_update, category_delete
inventory_view, inventory_create, inventory_update
order_view, order_create, order_update, order_cancel
customer_view, customer_create, customer_update
payment_view, payment_create
expense_view, expense_create, expense_update
report_view
user_view, user_create, user_update, user_delete
settings_manage
```

Admin can assign any subset of these to a staff account via:

```
GET /api/users/:id/permissions   → list all permissions with granted:true/false
PUT /api/users/:id/permissions   → body: { "permissionIds": [1, 2, 5, ...] }
```

(Frontend renders this as a checkbox list.)

> Note: table management (`POST/PUT/DELETE /api/tables`, status changes) is restricted to `role=admin` directly, since the spec's permission list has no dedicated `table_*` permission.

---

## 10. API Reference

All responses follow this shape:

```json
{ "success": true, "message": "...", "data": { } }
```
```json
{ "success": false, "message": "...", "error": null }
```

### Auth
| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/logout` | Authenticated |
| GET | `/api/auth/me` | Authenticated |

### Categories
| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/categories` | Public |
| GET | `/api/categories/:id` | Public |
| POST | `/api/categories` | `category_create` |
| PUT | `/api/categories/:id` | `category_update` |
| DELETE | `/api/categories/:id` | `category_delete` |

### Products
| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/products` | Public (supports `?page&limit&status&categoryId`) |
| GET | `/api/products/search?q=` | Public |
| GET | `/api/products/category/:categoryId` | Public |
| GET | `/api/products/:id` | Public |
| POST | `/api/products` (multipart, field `images`, up to 5) | `product_create` |
| PUT | `/api/products/:id` (multipart optional) | `product_update` |
| DELETE | `/api/products/:id` | `product_delete` |
| DELETE | `/api/products/images/:imageId` | `product_update` |
| PATCH | `/api/products/images/:imageId/primary` | `product_update` |

### Tables
| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/tables` (`?status=`) | Public |
| GET | `/api/tables/:id` | Public |
| POST / PUT / DELETE `/api/tables[/:id]` | admin only |
| PATCH | `/api/tables/:id/status` | admin only |

### Cart (guest token — see §8)
| Method | Endpoint |
|---|---|
| GET | `/api/cart` |
| POST | `/api/cart/items` — body `{ productId, quantity, tableId }` |
| PATCH | `/api/cart/items/:id/increase` |
| PATCH | `/api/cart/items/:id/decrease` |
| DELETE | `/api/cart/items/:id` |
| DELETE | `/api/cart/clear` |

### Orders
| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/orders` — body `{ tableId, note }` | Guest token (customer) |
| GET | `/api/orders` (`?status&page&limit`) | `order_view` |
| GET | `/api/orders/:id` | admin/staff, or the owning guest customer |
| GET | `/api/orders/:id/items` | admin/staff, or owning guest |
| GET | `/api/orders/:id/receipt` | admin/staff, or owning guest |
| GET | `/api/orders/:orderId/payment` | admin/staff, or owning guest |
| PATCH | `/api/orders/:id/status` — body `{ status }` | `order_update` |
| PATCH | `/api/orders/:id/cancel` | `order_cancel` |

Valid status transitions: `Waiting → Preparing → Ready → Completed`, with `Waiting/Preparing → Cancelled` also allowed. Any other transition is rejected with `400`.

### Payments
| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/payments` — body `{ orderId, paymentMethod, amount? }` | Guest token (customer) |
| GET | `/api/payments/:id` | `payment_view` |
| PATCH | `/api/payments/:id/status` — body `{ status }` | `payment_create` |

`paymentMethod`: `cash | qr | card | other`. QR/card are mocked to succeed instantly; swap the mock block in `src/services/paymentService.js` for a real provider later.

### Inventory
| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/inventory` | `inventory_view` |
| GET | `/api/inventory/transactions` (`?productId&type`) | `inventory_view` |
| GET | `/api/inventory/:productId` | `inventory_view` |
| POST | `/api/inventory/stock-in` — body `{ productId, quantity, reason }` | `inventory_create` |
| POST | `/api/inventory/adjust` — body `{ productId, newStock, reason }` | `inventory_update` |

### Customers
| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/customers` (`?type&page&limit`) | `customer_view` |
| GET | `/api/customers/:id` | `customer_view` |
| GET | `/api/customers/:id/orders` | `customer_view` |
| POST | `/api/customers` | `customer_create` |
| PUT / DELETE `/api/customers/:id` | `customer_update` |

### Expenses
| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/expenses` (`?category&page&limit`) | `expense_view` |
| GET | `/api/expenses/report?range=daily\|weekly\|monthly\|yearly` | `report_view` |
| GET | `/api/expenses/:id` | `expense_view` |
| POST | `/api/expenses` — body `{ category, description, amount, expenseDate }` | `expense_create` |
| PUT / DELETE `/api/expenses/:id` | `expense_update` |

### Reports
| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/reports/dashboard` | `report_view` |
| GET | `/api/reports/sales?range=today\|week\|month\|year\|custom&startDate&endDate` | `report_view` |
| GET | `/api/reports/expenses?range=monthly` | `report_view` |
| GET | `/api/reports/profit?range=today` | `report_view` |
| GET | `/api/reports/best-selling?limit=10&range=month` | `report_view` |
| GET | `/api/reports/customers` | `report_view` |

### Users (Admin)
| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/users` (`?role&status`) | `user_view` |
| GET | `/api/users/:id` | `user_view` |
| GET | `/api/users/:id/permissions` | `user_view` |
| POST | `/api/users` — body `{ name, email, password, phone, role, permissionIds }` | admin |
| PUT | `/api/users/:id` | admin |
| DELETE | `/api/users/:id` | admin |
| PATCH | `/api/users/:id/status` — body `{ status }` | admin |
| PUT | `/api/users/:id/permissions` — body `{ permissionIds }` | admin |

---

## 11. Testing with Postman

1. **Import** — create a new Postman collection called "Coffee Management API" and set a collection variable `baseUrl = http://localhost:5000/api`.
2. **Login as Admin**
   - `POST {{baseUrl}}/auth/login`
   - Body (JSON): `{ "email": "admin@coffee.com", "password": "Admin123!" }`
   - Copy `data.token` from the response into a collection variable `adminToken`.
   - On protected requests, set header `Authorization: Bearer {{adminToken}}`.
3. **Login as Staff** the same way into a `staffToken` variable, to test permission restrictions (e.g. staff cannot `DELETE /api/products/:id`).
4. **Customer ordering flow (no login):**
   - `GET {{baseUrl}}/tables` → pick a `tableId`
   - `GET {{baseUrl}}/products` → pick a `productId`
   - `POST {{baseUrl}}/cart/items` with body `{ "productId": 1, "quantity": 2, "tableId": 1 }`
     - Postman will receive an `x-guest-token` response header the first time — copy it into a collection variable `guestToken` and add header `x-guest-token: {{guestToken}}` to every subsequent cart/order/payment request in this flow.
   - `GET {{baseUrl}}/cart` → confirm items/total
   - `POST {{baseUrl}}/orders` with body `{ "tableId": 1 }` → note the returned `data.id` as `orderId`
   - `POST {{baseUrl}}/payments` with body `{ "orderId": {{orderId}}, "paymentMethod": "cash" }`
   - `GET {{baseUrl}}/orders/{{orderId}}/receipt` (send the same `x-guest-token`)
5. **Staff order management:**
   - `GET {{baseUrl}}/orders` with `Authorization: Bearer {{staffToken}}`
   - `PATCH {{baseUrl}}/orders/{{orderId}}/status` body `{ "status": "Preparing" }`
6. **Reports (admin only):**
   - `GET {{baseUrl}}/reports/dashboard` with `Authorization: Bearer {{adminToken}}`

---

## 12. Key Business Rules Implemented

- Passwords are always bcrypt-hashed; the `password` field is excluded from every `User` API response by default (Sequelize default scope).
- Product `price`/`stock` can never go negative (validated at both the request-validator and model level).
- Orders are created inside a single Sequelize transaction (`sequelize.transaction`): if stock check, order-item creation, stock deduction, cart clearing, or table update fails, everything rolls back.
- `OrderItem.productName` / `OrderItem.price` are snapshotted at order time, so editing a product later never changes historical orders.
- Every stock mutation (sale, stock-in, adjustment, cancellation restock) goes through `inventoryService.applyStockChange`, which always writes an `InventoryTransaction` row.
- Order status transitions are enforced by an explicit state machine (`ORDER_STATUS_TRANSITIONS` in `orderService.js`) — invalid transitions like `Completed → Preparing` return `400`.
- A `Paid` order cannot be paid again (`paymentService.createPayment` checks existing payment status).
- Only `Waiting`/`Preparing` orders can be cancelled; cancelling restocks the items.
- Tables automatically flip to `occupied` when an order is created against them and back to `available` once no active (`Waiting/Preparing/Ready`) order references them.

---

## 13. Extending to a Real Payment Provider

`src/services/paymentService.js` isolates the "gateway call" into a single `mockGatewayCharge()` function. To integrate a real QR/card provider, replace that function's body with the provider's API call and branch on its response — the rest of the transactional logic (payment row, order status update) stays the same.
