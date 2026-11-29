# 🛍️ ShopSphere — Multi-Vendor E-Commerce Platform

> **Web Development 3 — Capstone Project**
> Student: `<Your Name>` · Roll No: `<Your Roll No>` · GitHub: `<Repository URL>`

A full-stack, role-based e-commerce marketplace where **sellers** list products, **customers** shop and order, and **admins** oversee the platform. Built with Node.js, Express, MongoDB/Mongoose and JWT authentication.

---

## A. Problem Statement

**The problem.** Small and local businesses want to sell online, but building their own store is expensive and technically difficult. Customers, meanwhile, have no single place to compare products from many independent sellers, and platform owners lack visibility into sales, stock and user activity.

**Target users**
- **Small sellers / vendors** who need an easy way to list products, manage stock and fulfil orders.
- **Customers** who want to search, filter, add items to a cart, and track orders.
- **Platform administrators** who need to moderate users and monitor business performance.

**Real-world use case.** A seller in Gurugram lists a keyboard. A customer searches "keyboard", sorts by price, adds it to the cart and checks out. The seller sees the order, marks it *Shipped*, and the admin sees revenue rise on the analytics dashboard.

**Why it is needed.** The app provides secure accounts, role-based access, safe stock handling (no overselling), order lifecycle tracking and sales analytics in one platform — the core features of real marketplaces such as Amazon, Flipkart or Etsy.

---

## B. Solution & Technology Stack

### Features implemented
| Area | Features |
|---|---|
| Authentication | Register, login, logout, **access + refresh tokens** (rotation), change password, bcrypt hashing |
| Authorization | **RBAC** with 3 roles (customer / seller / admin), protected routes, ownership checks |
| Products | CRUD, full-text search, category/price filters, sorting, pagination, low-stock alerts |
| Cart | Add, update quantity, remove, clear (stock-aware) |
| Orders | Place order (from request body or cart), atomic stock reservation with rollback, order history, cancel with restock, seller fulfilment, status workflow |
| Analytics | MongoDB **aggregation pipelines**: revenue, top products, revenue by category, orders by status, daily revenue |
| Admin | List / deactivate / delete users, view all orders, platform dashboard |
| UI / UX | Blue & white theme, hero carousel, skeleton loading screens, filter sidebar with applied-filter chips, product detail page, wishlist, slide-in cart drawer, 4-step order tracker, dashboards with charts, responsive and keyboard accessible |
| Quality | Centralized error handling, request logging to file, input validation, `.env` configuration, seed script, responsive frontend |

### Technology stack
| Layer | Technology | How it is used |
|---|---|---|
| Runtime | **Node.js** + NPM | Server runtime, dependency management, scripts |
| Framework | **Express.js** | Routing, middleware chaining, REST API, static file serving |
| Database | **MongoDB** (Atlas or local) | Stores users, products, carts and orders |
| ODM | **Mongoose** | Schemas, validation, indexes, population, hooks |
| Auth | **jsonwebtoken**, **bcrypt** | JWT access/refresh tokens; password hashing |
| Config | **dotenv** | Environment variables and secrets |
| Other | **cors**, **nodemon** | Cross-origin handling; auto-restart in development |
| Frontend | HTML, CSS, vanilla JavaScript (`fetch`) | Single-page UI served by Express from `/public` |
| Testing | Postman / cURL | API testing and debugging |

### How course concepts map to the project
| Unit | Lectures | Where in the project |
|---|---|---|
| 1 | 1–2 Backend & HTTP | REST design, correct verbs (GET/POST/PUT/DELETE) and status codes (200, 201, 400, 401, 403, 404, 409, 500) |
| 1 | 3–4 Node & modules | `package.json`, npm scripts, CommonJS `require`/`module.exports` throughout `src/` |
| 1 | 5 Core modules | `path`, `fs` (access logger), `crypto` (refresh-token hash, order numbers) |
| 1 | 6 Process & CLI | `process.env`, `process.exit`, `process.on('unhandledRejection'/'SIGINT')`, `process.argv` in `seed/seed.js` |
| 1 | 7–8 Server & testing | `server.js`; API tested with Postman/cURL |
| 2 | 9–11 Express, CRUD, req/res | `src/app.js`, product/cart/order CRUD, `req.body/params/query` |
| 2 | 12–14 MVC | `models/`, `controllers/`, `routes/` separation + `public/` as the View |
| 2 | 15 Routing & REST | Resource-based routes under `/api/*` using `router.route()` |
| 2 | 16–17 Middleware | `logger`, `protect`, `authorize` chained per route |
| 2 | 18 Error handling | `ApiError`, `asyncHandler`, `notFound`, `error` middleware |
| 3 | 19–22 DB & MongoDB | MongoDB with CRUD, `$text`, `$gte/$lte`, `$inc`, sort/skip/limit |
| 3 | 23 Aggregation & indexing | `admin.controller.js` pipelines (`$unwind`, `$group`, `$lookup`); indexes in `Product` and `Order` |
| 3 | 24 Data modelling | **Referencing** (product→seller, order→user) and **embedding** (order items snapshot, cart items) |
| 3 | 25–28 Mongoose & REST+DB | Schemas, validators, hooks, `connectDB`, full DB-backed APIs |
| 4 | 29–30 Env & config | `.env`, `.env.example`, `src/config/env.js` validates required variables |
| 4 | 31–33 Auth, authz, bcrypt | `user.controller.js`, `User` pre-save hook |
| 4 | 34–35 JWT & refresh tokens | `utils/tokens.js`, `/refresh-token` with rotation and revocation |
| 4 | 36–37 Protected routes & RBAC | `middleware/auth.js` (`protect`, `authorize`) |
| 4 | 41 Integration | `public/` frontend consumes the API with automatic token refresh |

### Folder structure
```
ecommerce-capstone/
├── README.md
├── package.json
├── .env.example
├── .gitignore
├── server.js                  # Entry point
├── seed/seed.js               # CLI: --import / --destroy sample data
├── logs/                      # access.log written at runtime
├── public/                    # Frontend (index.html, style.css, app.js)
└── src/
    ├── app.js                 # Express app & middleware chain
    ├── config/                # env.js (dotenv), db.js (Mongo connection)
    ├── models/                # User, Product, Cart, Order
    ├── controllers/           # user, product, cart, order, admin
    ├── routes/                # user, product, cart, order, seller, admin
    ├── middleware/            # auth (protect/authorize), logger, error, notFound
    └── utils/                 # ApiError, asyncHandler, tokens
```

### Data model (summary)
- **User** — name, email (unique), password (hashed, `select:false`), role, phone, address, isActive, refreshTokenHash
- **Product** — name, description, price, stock, category, images, `seller → User`, isActive. Indexes: text(name, description), (category, price), seller
- **Cart** — `user → User` (unique), items `[ {product → Product, quantity} ]`
- **Order** — orderNumber, `user → User`, items `[ {product, name, price, quantity, seller} ]` (snapshot), shippingAddress, paymentMethod, totalAmount, status. Indexes: (user, createdAt), items.seller, status

---

## C. How to Run the Application

### 1. Prerequisites
- [Node.js](https://nodejs.org) **v18 or later** (includes npm)
- [MongoDB Community Server](https://www.mongodb.com/try/download/community) running locally **or** a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster
- [Git](https://git-scm.com)
- *(Optional)* Postman for API testing

### 2. Clone the repository
```bash
git clone https://github.com/Vicky0079/ShopSphere.git
cd ecommerce-capstone
```

### 3. Install dependencies
```bash
npm install
```

### 4. Configure environment variables
```bash
cp .env.example .env          # Windows (cmd): copy .env.example .env
```
Edit `.env`:

| Variable | Description | Example |
|---|---|---|
| `PORT` | Server port | `5000` |
| `NODE_ENV` | `development` or `production` | `development` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/shopsphere` |
| `JWT_ACCESS_SECRET` | Secret for access tokens | long random string |
| `JWT_REFRESH_SECRET` | Secret for refresh tokens (different from above) | long random string |
| `JWT_ACCESS_EXPIRES` | Access token lifetime | `15m` |
| `JWT_REFRESH_EXPIRES` | Refresh token lifetime | `7d` |
| `BCRYPT_SALT_ROUNDS` | bcrypt cost factor | `10` |
| `CLIENT_ORIGIN` | Allowed CORS origin | `http://localhost:5000` |

Generate a strong secret:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 5. Database setup
**Option A — Local MongoDB:** make sure `mongod` is running, then keep `MONGO_URI=mongodb://127.0.0.1:27017/shopsphere`.

**Option B — MongoDB Atlas:**
1. Create a free cluster → *Database Access* → add a user with a password.
2. *Network Access* → allow your IP (or `0.0.0.0/0` for testing only).
3. *Connect → Drivers* → copy the URI, e.g. `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/shopsphere`, and paste into `MONGO_URI`.

The database and collections are created automatically on first use.

### 6. Seed sample data (recommended)
```bash
npm run seed            # imports 4 users + 14 products (real photos from Unsplash)
npm run seed:destroy    # removes all data
```

| Role | Email | Password |
|---|---|---|
| Admin | `admin@shopsphere.com` | `Admin@123` |
| Seller | `seller@shopsphere.com` | `Seller@123` |
| Seller 2 | `seller2@shopsphere.com` | `Seller@123` |
| Customer | `customer@shopsphere.com` | `Customer@123` |

### 7. Run the application
The Express server serves **both** the backend API and the frontend, so one command runs everything:
```bash
npm run dev     # development (nodemon, auto-restart)
# or
npm start       # production-style
```

### 8. Access URLs
| What | URL |
|---|---|
| Frontend (UI) | http://localhost:5000 |
| API base | http://localhost:5000/api |
| Health check | http://localhost:5000/api/health |

---

> **Sample data note:** product photos are hotlinked from [Unsplash](https://unsplash.com/license) (free licence). Brands are fictional, and ratings / review counts are seeded demo values, not real customer reviews.

---

## D. Actors / User Roles

| Actor | How they get the role | Responsibilities & permissions |
|---|---|---|
| **Guest** (not logged in) | — | Browse and search products, view product details, register, log in |
| **Customer** | Self-register (`role: "customer"`, default) | Everything a guest can, plus: manage profile, manage cart, place orders, view own orders, cancel own orders (while *Pending/Confirmed*) |
| **Seller** | Self-register (`role: "seller"`) | Manage profile; create, update and delete **own** products; view orders containing own products; update their status (*Confirmed → Shipped → Delivered*); view own sales analytics and low-stock alerts |
| **Admin** | Created only via seed script (cannot self-register) | Full platform control: manage any product; list, deactivate or delete users; view all orders and set any status (including *Cancelled*); view platform-wide analytics |

Security rules enforced in code: passwords hashed with bcrypt; admin role cannot be self-assigned; sellers cannot touch other sellers' products or orders; customers can only see their own orders; deactivated users are blocked at login and on every request; refresh tokens are stored hashed and revoked on logout/password change.

---

## E. Actor-Wise API Documentation

**Base URL:** `http://localhost:5000/api`
**Auth header** for protected endpoints: `Authorization: Bearer <accessToken>`
**Response format:** success → `{ "success": true, "message"?, "data" }` · error → `{ "success": false, "message" }`

**Status codes used:** `200` OK · `201` Created · `400` Validation/bad input · `401` Not authenticated / invalid token · `403` Forbidden (wrong role / not owner) · `404` Not found · `409` Conflict (duplicate email, insufficient stock) · `500` Server error

### 1. Common — Guest / Public

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/health` | API health check | None |
| POST | `/users/register` | Register as customer or seller | None |
| POST | `/users/login` | Login, receive tokens | None |
| POST | `/users/refresh-token` | Get a new access + refresh token pair | None (refresh token in body) |
| GET | `/products` | Browse products (search, filter, sort, paginate) | None |
| GET | `/products/:id` | Product details | None |

#### POST `/users/register`
Body: `name` (2–60 chars), `email`, `password` (min 6), `role` (`customer` \| `seller`, optional), `phone`, `address` (optional)
```json
{ "name": "Riya Sharma", "email": "riya@example.com", "password": "Secret@123", "role": "customer" }
```
Response `201`:
```json
{
  "success": true,
  "message": "Registered successfully",
  "data": {
    "user": { "_id": "665f1c...", "name": "Riya Sharma", "email": "riya@example.com", "role": "customer", "isActive": true },
    "accessToken": "eyJhbGciOi...",
    "refreshToken": "eyJhbGciOi..."
  }
}
```
Errors: `400` validation (e.g. "Please provide a valid email") · `409` "email already exists" · `403` if role is `admin`.

#### POST `/users/login`
```json
{ "email": "customer@shopsphere.com", "password": "Customer@123" }
```
Response `200`: same shape as register with `"message": "Login successful"`. Errors: `401` "Invalid email or password" · `403` "Account is deactivated".

#### POST `/users/refresh-token`
```json
{ "refreshToken": "eyJhbGciOi..." }
```
Response `200`: `{ "success": true, "message": "Token refreshed", "data": { "accessToken": "...", "refreshToken": "..." } }`
The old refresh token is invalidated (rotation). Error `401` if invalid, expired, or already used.

#### GET `/products`
Query params (all optional): `search`, `category`, `minPrice`, `maxPrice`, `minRating` (e.g. `4`), `deals=true` (30%+ off), `inStock=true`, `ids` (comma-separated product ids), `sort` (`newest` \| `rating` \| `price_asc` \| `price_desc`), `page` (default 1), `limit` (default 12, max 50)

Example: `GET /products?search=keyboard&category=electronics&sort=price_asc&page=1&limit=5`
```json
{
  "success": true, "count": 1, "total": 1, "page": 1, "pages": 1,
  "data": [
    { "_id": "665f2a...", "name": "Mechanical Keyboard", "price": 3299, "stock": 25, "category": "electronics",
      "description": "Hot-swappable 75% keyboard with tactile switches.", "seller": { "_id": "665f1b...", "name": "Tech Hub Seller" } }
  ]
}
```

#### GET `/products/:id`
Response `200`: `{ "success": true, "data": { ...product } }` · `404` "Product not found"

---

### 2. Actor: Any logged-in user (Customer / Seller / Admin)

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/users/logout` | Revoke refresh token | Bearer token |
| GET | `/users/profile` | View own profile | Bearer token |
| PUT | `/users/profile` | Update `name`, `phone`, `address` | Bearer token |
| PUT | `/users/change-password` | Change password (forces re-login) | Bearer token |

#### PUT `/users/profile`
```json
{ "name": "Riya S.", "phone": "9876543210", "address": "Gurugram, Haryana" }
```
Response `200`: `{ "success": true, "message": "Profile updated", "data": { ...user } }`

#### PUT `/users/change-password`
```json
{ "currentPassword": "Customer@123", "newPassword": "NewSecret@456" }
```
Response `200`: `{ "success": true, "message": "Password changed. Please log in again." }` · `401` if current password is wrong.

---

### 3. Actor: Customer 🛒 *(requires role `customer`)*

| Method | Endpoint | Description |
|---|---|---|
| GET | `/cart` | View cart with total |
| POST | `/cart/items` | Add item `{ productId, quantity }` |
| PUT | `/cart/items/:productId` | Set item quantity `{ quantity }` |
| DELETE | `/cart/items/:productId` | Remove an item |
| DELETE | `/cart` | Clear cart |
| POST | `/orders` | Place an order |
| GET | `/orders/my-orders` | View personal orders |
| GET | `/orders/:id` | View one of own orders |
| PUT | `/orders/:id/cancel` | Cancel own order (Pending/Confirmed only; stock restored) |

#### POST `/cart/items`
```json
{ "productId": "665f2a...", "quantity": 2 }
```
Response `200`:
```json
{ "success": true, "message": "Item added to cart",
  "data": { "items": [ { "product": { "_id": "665f2a...", "name": "Mechanical Keyboard", "price": 3299, "stock": 25 }, "quantity": 2 } ], "totalAmount": 6598 } }
```
Errors: `404` product not found · `409` "Only N unit(s) ... in stock" · `400` invalid quantity.

#### POST `/orders`
Provide `items` for a direct purchase, **or omit `items` to check out the cart**. `paymentMethod` is `COD` (default) or `ONLINE` (mock).
```json
{
  "items": [ { "productId": "665f2a...", "quantity": 2 } ],
  "shippingAddress": "Delhi, India"
}
```
Response `201`:
```json
{
  "success": true,
  "message": "Order placed successfully",
  "data": { "orderId": "ORD-4821753", "id": "6660aa...", "status": "Pending", "totalAmount": 6598 }
}
```
Errors: `400` missing address / empty order · `404` product not found · `409` "Insufficient stock for <name>" (any stock already reserved is rolled back).

#### GET `/orders/my-orders`
```json
{ "success": true, "count": 1, "data": [
  { "_id": "6660aa...", "orderNumber": "ORD-4821753", "status": "Pending", "totalAmount": 6598,
    "shippingAddress": "Delhi, India", "paymentMethod": "COD",
    "items": [ { "product": "665f2a...", "name": "Mechanical Keyboard", "price": 3299, "quantity": 2, "seller": "665f1b..." } ] } ] }
```

#### PUT `/orders/:id/cancel`
Response `200`: `{ "success": true, "message": "Order cancelled", "data": { ...order, "status": "Cancelled" } }` · `400` "Cannot cancel an order that is Shipped"

---

### 4. Actor: Seller 🏪 *(requires role `seller`)*

| Method | Endpoint | Description |
|---|---|---|
| POST | `/products` | Create a product |
| GET | `/products/seller/mine` | List own products (incl. inactive) |
| PUT | `/products/:id` | Update own product |
| DELETE | `/products/:id` | Delete own product |
| GET | `/orders/seller/orders` | Orders containing own products (only own items shown) |
| PUT | `/orders/:id/status` | Set status to `Confirmed`, `Shipped` or `Delivered` |
| GET | `/seller/stats` | Own sales analytics + low-stock list |

#### POST `/products`
```json
{ "name": "Wireless Mouse", "description": "Ergonomic 2.4GHz mouse", "price": 899, "stock": 50, "category": "electronics" }
```
Response `201`: `{ "success": true, "message": "Product created", "data": { "_id": "...", "seller": "665f1b...", ... } }`
Errors: `400` validation (e.g. "Price must be at least 1") · `403` wrong role.

#### PUT `/products/:id`
```json
{ "price": 799, "stock": 45 }
```
Response `200`: `{ "success": true, "message": "Product updated", "data": { ... } }` · `403` "You can only modify your own products".

#### PUT `/orders/:id/status`
```json
{ "status": "Shipped" }
```
Response `200`: `{ "success": true, "message": "Order marked Shipped", "data": { ... } }` · `403` order has none of your products / status not allowed for sellers.

#### GET `/seller/stats`
```json
{ "success": true, "data": {
  "totals": { "revenue": 6598, "unitsSold": 2, "orders": 1 },
  "topProducts": [ { "_id": "665f2a...", "name": "Mechanical Keyboard", "unitsSold": 2, "revenue": 6598 } ],
  "byCategory": [ { "_id": "electronics", "revenue": 6598, "unitsSold": 2 } ],
  "byStatus": [ { "_id": "Pending", "count": 1 } ],
  "daily": [ { "_id": "2026-11-29", "revenue": 6598 } ],
  "productCount": 6,
  "lowStock": []
} }
```

---

### 5. Actor: Admin 👑 *(requires role `admin`)*

| Method | Endpoint | Description |
|---|---|---|
| GET | `/admin/users` | List users (`?role=seller` optional) |
| PUT | `/admin/users/:id/status` | Activate / deactivate a user |
| DELETE | `/admin/users/:id` | Delete a user |
| GET | `/admin/orders` | List all orders (`?status=Pending` optional) |
| PUT | `/orders/:id/status` | Set **any** status (incl. `Cancelled`, restocks items) |
| GET | `/admin/stats` | Platform analytics (aggregation pipelines) |
| PUT | `/products/:id` | Edit any product |
| DELETE | `/products/:id` | Remove any product |
| POST | `/products` | Create a product |

#### PUT `/admin/users/:id/status`
```json
{ "isActive": false }
```
Response `200`: `{ "success": true, "message": "User deactivated", "data": { ...user } }` · `400` cannot deactivate yourself.

#### GET `/admin/stats`
```json
{ "success": true, "data": {
  "totals": { "revenue": 48230, "unitsSold": 31, "orders": 14 },
  "topProducts": [ { "name": "Classic Cotton T-Shirt", "unitsSold": 9, "revenue": 5391 } ],
  "byCategory": [ { "_id": "electronics", "revenue": 31200, "unitsSold": 12 } ],
  "byStatus": [ { "_id": "Delivered", "count": 6 }, { "_id": "Pending", "count": 5 } ],
  "daily": [ { "_id": "2026-11-28", "revenue": 8200 } ],
  "usersByRole": [ { "_id": "customer", "count": 9 }, { "_id": "seller", "count": 3 }, { "_id": "admin", "count": 1 } ],
  "productCount": 38
} }
```

---

### Quick test with cURL
```bash
# 1. Login
curl -X POST http://localhost:5000/api/users/login -H "Content-Type: application/json" \
  -d '{"email":"customer@shopsphere.com","password":"Customer@123"}'

# 2. Use the returned accessToken
curl http://localhost:5000/api/users/profile -H "Authorization: Bearer <accessToken>"

# 3. Place an order
curl -X POST http://localhost:5000/api/orders -H "Content-Type: application/json" \
  -H "Authorization: Bearer <accessToken>" \
  -d '{"items":[{"productId":"<productId>","quantity":2}],"shippingAddress":"Delhi, India"}'

# 4. RBAC check — a customer calling an admin route returns 403
curl http://localhost:5000/api/admin/stats -H "Authorization: Bearer <accessToken>"
```

## Possible Future Improvements
Payment gateway integration, product image upload, reviews & ratings, email notifications, rate limiting and `helmet`, automated tests (Jest + Supertest), Swagger/OpenAPI docs, deployment on Render/Railway with MongoDB Atlas.

## License
Educational project — Web Development 3 Capstone.
