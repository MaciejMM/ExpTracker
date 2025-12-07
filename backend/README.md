# Expense Tracker Backend API

A complete backend API for managing monthly expenses built with Node.js, Express, TypeScript, and MongoDB.

## Features

- ✅ CRUD operations for Months
- ✅ CRUD operations for Expenses
- ✅ Copy expenses from previous month
- ✅ Summary endpoint with statistics
- ✅ MongoDB with Mongoose ODM
- ✅ Zod validation
- ✅ Security middleware (Helmet, CORS, Rate Limiting)
- ✅ Comprehensive test suite
- ✅ Docker support

## Prerequisites

- Node.js 20+
- MongoDB (or use Docker)
- pnpm (or npm/yarn)

## Installation

```bash
cd backend
pnpm install
```

## Environment Variables

Copy the appropriate `.env` file based on your environment:

- `.env` - Base configuration
- `.env.development` - Development environment
- `.env.production` - Production environment
- `.env.test` - Test environment

The config loader automatically loads the correct file based on `NODE_ENV`.

## Running the Server

### Development
```bash
pnpm dev
```

### Production
```bash
pnpm build
pnpm start
```

### Seed Database
```bash
pnpm seed
```

## API Endpoints

### Months

- `POST /api/months` - Create a month
- `GET /api/months` - Get all months
- `GET /api/months/:id` - Get month by ID
- `DELETE /api/months/:id` - Delete a month

### Expenses

- `POST /api/expenses` - Create an expense
- `GET /api/expenses?monthId=...` - Get expenses (optionally filtered by monthId)
- `GET /api/expenses/:id` - Get expense by ID
- `PATCH /api/expenses/:id` - Update an expense
- `DELETE /api/expenses/:id` - Delete an expense
- `POST /api/expenses/copy-from-previous` - Copy expenses from previous month

### Summary

- `GET /api/summary/:monthId` - Get summary statistics for a month

## Testing

```bash
pnpm test
```

## Docker

Start all services (MongoDB, Mongo Express, Backend):

```bash
docker-compose up
```

## Health Check

```bash
curl http://localhost:4000/health
```




