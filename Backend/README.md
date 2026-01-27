# DailyAcc247 Backend

NestJS backend API for DailyAcc247 gaming marketplace.

## Features

- 🛒 Game account marketplace
- 💰 Multiple payment gateways (PayOS, PayPal)
- 🎮 Game top-up services
- 💎 CS2 skin trading
- 💬 Live chat support
- 📊 Admin dashboard
- 🔐 JWT authentication
- 📧 Email notifications
- 🔄 Excel/Google Sheets sync
- 🚀 **High Performance**: Redis Caching enabled
- 🛡️ **Secure**: Atomic Wallet Transactions (Race Condition Proof)

## Quick Start

### 🚀 Docker Setup (Recommended)

#### Prerequisites
- Install [Docker Desktop](https://www.docker.com/products/docker-desktop)

#### Quick Start
```bash
# 1. Run install script
install.bat  # Windows
# or
chmod +x install.sh && ./install.sh  # Linux/Mac

# 2. Copy Docker environment file
cp .env.docker .env

# 3. Start database services
docker-compose up -d postgres redis

# 4. Wait for databases to be ready (check with: docker-compose logs postgres)
timeout /t 10

# 5. Setup database schema
npx prisma migrate dev

# 6. Seed test data
npm run db:test-seed

# 7. Start full stack (database + backend)
docker-compose up

# Access URLs:
# - API: http://localhost:3001/api/v1
# - Docs: http://localhost:3001/api/docs
# - Test UI: Backend/test-ui.html (open in browser)
```

#### Alternative: Development with Hot Reload
```bash
# Start databases only
docker-compose up -d postgres redis

# Run backend locally with hot reload
npm run start:dev
```

#### Docker Commands
```bash
# Start all services
docker-compose up

# Start in background
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f api
docker-compose logs -f postgres
docker-compose logs -f redis

# Restart specific service
docker-compose restart api

# Connect to database
docker-compose exec postgres psql -U postgres -d dailyacc247

# Reset everything (WARNING: deletes data)
docker-compose down -v

# Clean up
docker system prune -a
```

### 🔧 Manual Setup (Advanced)

#### Windows Setup
```batch
# Run install script
install.bat

# Or manually:
npm install
npx prisma generate
copy .env.example .env
# Edit DATABASE_URL for your local PostgreSQL
npx prisma migrate dev
npm run db:test-seed
npm run start:dev
```

#### Linux/Mac Setup
```bash
# Run install script
chmod +x install.sh && ./install.sh

# Or manually:
npm install
npx prisma generate
cp .env.example .env
# Edit DATABASE_URL for your local PostgreSQL
npx prisma migrate dev
npm run db:test-seed
npm run start:dev
```

### Manual Setup Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Setup Database**
   ```bash
   npx prisma generate
   npx prisma migrate dev
   ```

3. **Configure Environment**
   ```bash
   ```bash
   # Windows
   copy .env.example .env
   
   # Linux/Mac
   cp .env.example .env
   
   # Edit .env and ensure REDIS_HOST is configured
   ```
   ```

4. **Seed Test Data**
   ```bash
   npm run db:test-seed
   ```

5. **Start Server**
   ```bash
   npm run start:dev
   ```

## Project Structure

```
src/
├── common/                    # Shared utilities
├── config/                    # Configuration
├── database/                  # Prisma database
├── modules/                   # Feature modules
│   ├── auth/                  # Authentication
│   ├── users/                 # User management
│   ├── products/              # Game accounts
│   ├── categories/            # Categories
│   ├── orders/                # Order management
│   ├── payments/              # Payment gateways
│   ├── wallet/                # User wallet
│   ├── topup/                 # Game top-up
│   ├── skins/                 # CS2 skins
│   └── chat/                  # Live chat
├── jobs/                      # Cron jobs
└── main.ts                    # Application entry
```

## Environment Variables

Copy `.env.example` to `.env` and configure accordingly:
```bash
cp .env.example .env
```
Key configurations:
- `DATABASE_URL`: PostgreSQL connection string.
- `REDIS_HOST`: Redis Host (default: localhost).
- `JWT_SECRET`: Secure key for Auth.

## 🚀 Performance & Optimizations
This backend has been optimized for high traffic:
1.  **Redis Caching**:
    - `findAll` (Listings): Cached for **1 minute**.
    - `findOne` (Details): Cached for **5 minutes**.
    - **Smart Invalidation**: Cache is automatically cleared when Admin updates/deletes products.
2.  **Atomic Transactions**:
    - Wallet payments use **Atomic Decrement** logic to prevent "Race Conditions" (Double Spending).
3.  **View Counts**:
    - Deferred updates to prevent Database Locking during traffic spikes.
4.  **Cloudflare Ready**:
    - `API_URL` is configurable via `NEXT_PUBLIC_API_URL` for Tunnel deployments.

## Testing Your API

### 🧪 Test Interfaces

**1. Swagger UI (Interactive Testing)**
- URL: `http://localhost:3001/api/docs`
- Features: Try APIs directly, JWT auth, request/response examples

**2. HTML Test Page (Simple UI)**
- File: `Backend/test-ui.html`
- Features: One-click testing, auto token management

### 📋 Test Accounts

| Role | Email | Password | Balance |
|------|-------|----------|---------|
| **User** | `user@example.com` | `user123` | 1,000,000 VND |
| **Admin** | `admin@dailyacc247.com` | `admin123` | - |

### 🧪 Sample Test Flow

1. **Health Check**
   ```bash
   GET http://localhost:3001/api/v1/health
   ```

2. **Authentication**
   ```bash
   POST http://localhost:3001/api/v1/auth/login
   {
     "email": "user@example.com",
     "password": "user123"
   }
   ```

3. **Browse Products**
   ```bash
   GET http://localhost:3001/api/v1/products?page=1&limit=10
   ```

4. **Create Order**
   ```bash
   POST http://localhost:3001/api/v1/orders
   Authorization: Bearer YOUR_JWT_TOKEN
   {
     "items": [{
       "productId": "PRODUCT_ID_HERE",
       "productName": "Test Product",
       "productSku": "TEST-001",
       "quantity": 1,
       "unitPrice": 100000,
       "totalPrice": 100000
     }],
     "paymentMethod": "PAYOS",
     "subtotal": 100000,
     "total": 100000
   }
   ```

## API Endpoints Overview

### 🔐 Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `POST /auth/refresh` - Refresh JWT token
- `GET /auth/me` - Get current user profile

### 📁 Categories
- `GET /categories` - List categories
- `GET /categories/tree` - Get category tree
- `GET /categories/:id` - Get category by ID
- `POST /categories` - Create category (Admin)

### 🎮 Products
- `GET /products` - List products with filters
- `GET /products/:id` - Get product details
- `GET /products/:id/plans` - Get product plans
- `POST /products` - Create product (Admin)
- `POST /products/:id/import-accounts` - Import accounts (Admin)

### 🛒 Orders
- `POST /orders` - Create new order
- `GET /orders` - Get user orders
- `GET /orders/:orderNumber` - Get order details

### 💳 Payments
- `POST /payments/payos` - Create PayOS payment
- `POST /payments/paypal` - Create PayPal payment
- `GET /payments/status/:orderId` - Get payment status

### 💰 Wallet
- `GET /wallet` - Get wallet balance
- `GET /wallet/transactions` - Get transaction history
- `GET /wallet/stats` - Get wallet statistics

### 💸 Withdrawals
- `POST /withdraw` - Create withdrawal request
- `GET /withdraw` - Get user withdrawal requests
- `GET /withdraw/admin/all` - Get all requests (Admin)
- `POST /withdraw/admin/:id/approve` - Approve request (Admin)

## API Documentation

- Base URL: `http://localhost:3001/api/v1`
- Health check: `GET /health`
- Full API docs: See `docs/API_ENDPOINTS.md`

## Development

```bash
# Development
npm run start:dev

# Production build
npm run build
npm run start:prod

# Testing
npm run test
npm run test:e2e

# Linting
npm run lint
```

## Database

Uses PostgreSQL with Prisma ORM.

```bash
# Generate Prisma client
npx prisma generate

# Create migration
npx prisma migrate dev

# View database
npx prisma studio
```

## 🐛 Troubleshooting

### Database Connection Issues
```bash
# Check if PostgreSQL is running
docker-compose ps postgres

# View database logs
docker-compose logs postgres

# Connect to database manually
docker-compose exec postgres psql -U postgres -d dailyacc247

# Reset database
docker-compose down -v
docker-compose up -d postgres
```

### Port Conflicts
```bash
# Check what's using port 3001
netstat -ano | findstr :3001  # Windows
lsof -i :3001                  # Linux/Mac

# Change port in docker-compose.yml
ports:
  - "3002:3001"  # Use port 3002 instead
```

### Prisma Issues
```bash
# Regenerate Prisma client
npx prisma generate

# Reset database
npx prisma migrate reset --force

# View database in browser
npx prisma studio
```

### Container Issues
```bash
# Rebuild containers
docker-compose build --no-cache

# Start fresh
docker-compose down -v
docker-compose up --build
```