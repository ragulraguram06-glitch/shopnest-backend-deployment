# Shop Nest Backend API

RESTful E-Commerce backend built with Express, MongoDB/Mongoose, bcryptjs, JSON Web Tokens (JWT), and CORS.

## Project Structure

```text
├── config/
│   ├── cors.js              # CORS allowlist for localhost:5173 and Netlify URL
│   └── db.js                # Mongoose connection helper
├── controllers/
│   ├── authController.js    # Register, login (bcrypt.compare), getMe
│   ├── orderController.js   # Create order, get my orders (populated), update status
│   └── productController.js # Product CRUD with ?category= & ?maxPrice= filters
├── middleware/
│   ├── authMiddleware.js    # JWT verification (req.user) & role-based access (403)
│   └── errorMiddleware.js   # 404 handler & structured JSON global error handler
├── models/
│   ├── Order.js             # Order schema (userId ref User, items, totalAmount, status)
│   ├── Product.js           # Product schema
│   └── User.js              # User schema (name, email, password, role)
├── routes/
│   ├── authRoutes.js
│   ├── orderRoutes.js
│   └── productRoutes.js
├── tests/
│   └── api.test.js          # Supertest + node:test API integration suite
├── utils/
│   └── AppError.js          # Custom operational error class
├── app.js                   # Express app setup
├── server.js                # Entry point (loads .env, connects DB, starts server)
├── postman_collection.json  # Importable Postman v2.1 collection
├── .env.example
└── package.json
```

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your values:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGO_URI=mongodb://127.0.0.1:27017/shopnest
   JWT_SECRET=your_super_secret_jwt_key
   JWT_EXPIRES_IN=7d
   CLIENT_URL=https://your-app.netlify.app
   CORS_ORIGINS=http://localhost:5173
   ```
3. Run the server:
   ```bash
   npm run dev
   ```
4. Run integration tests (requires local MongoDB running on `127.0.0.1:27017` or `TEST_MONGO_URI`):
   ```bash
   npm test
   ```

## API Endpoints

### Health
- `GET /` — API welcome check
- `GET /api/health` — Service health status

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register user (`name`, `email`, `password`, optional `role`: `'user' | 'admin'`), hashes password, returns JWT
- `POST /api/auth/login` — Authenticate user with `bcrypt.compare()`, returns JWT
- `GET /api/auth/me` — Protected; returns authenticated user profile

### Products (`/api/products`)
- `GET /api/products` — Public; supports `?category=` and `?maxPrice=` query filters
- `GET /api/products/:id` — Public; get single product
- `POST /api/products` — Protected (`admin` only; non-admin gets `403`)
- `PUT /api/products/:id` — Protected (`admin` only; non-admin gets `403`)
- `DELETE /api/products/:id` — Protected (`admin` only; non-admin gets `403`)

### Orders (`/api/orders`)
- `POST /api/orders` — Protected (authenticated user); creates order with `status: "pending"` and calculated `totalAmount`
- `GET /api/orders/my` — Protected (authenticated user); returns user's orders populated with `userId` (`name`, `email`, `role`)
- `PUT /api/orders/:id/status` — Protected (`admin` only; non-admin gets `403`); updates status to `pending`, `shipped`, or `delivered`

## Deployment (Render.com or Railway.app)

1. Push this repository to GitHub.
2. Create a MongoDB Atlas cluster and copy your connection string into `MONGO_URI`.
3. **Render.com**:
   - Create a new **Web Service** linked to your GitHub repo.
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Add Environment Variables: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `CLIENT_URL=https://<your-netlify-site>.netlify.app`.
4. **Railway.app**:
   - Create a new project from your GitHub repo.
   - Railway auto-detects `npm start`.
   - Set the same environment variables (`MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`).
5. Import `postman_collection.json` into Postman and set the `baseUrl` collection variable to your deployed Render/Railway URL.
