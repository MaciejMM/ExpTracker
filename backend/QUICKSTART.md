# Quick Start Guide

## Prerequisites
- Node.js 20+
- Docker (for MongoDB)
- pnpm (or npm)

## Steps to Run

### 1. Start MongoDB

Option A: Using Docker Compose (recommended)
```bash
cd backend
docker-compose up -d mongodb
```

Option B: Using Docker directly
```bash
docker run -d --name expenses_mongodb -p 27017:27017 mongo:7.0
```

Option C: Use local MongoDB if installed
```bash
mongod
```

### 2. Install Dependencies (if not done)
```bash
cd backend
pnpm install
```

### 3. Start the Backend Server
```bash
pnpm dev
```

The server will start on `http://localhost:4000`

### 4. Verify it's Running
```bash
curl http://localhost:4000/health
```

Expected response:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-..."
}
```

### 5. (Optional) Seed the Database
```bash
pnpm seed
```

## Testing Endpoints

### Create a Month
```bash
curl -X POST http://localhost:4000/api/months \
  -H "Content-Type: application/json" \
  -d '{"year": 2024, "month": 1}'
```

### Get All Months
```bash
curl http://localhost:4000/api/months
```

### Create an Expense
```bash
curl -X POST http://localhost:4000/api/expenses \
  -H "Content-Type: application/json" \
  -d '{
    "monthId": "<MONTH_ID>",
    "name": "Groceries",
    "amount": 100.50,
    "category": "Food",
    "date": "2024-01-15"
  }'
```

### Get Summary
```bash
curl http://localhost:4000/api/summary/<MONTH_ID>
```

## Run Tests
```bash
pnpm test
```

## Docker Compose (Full Stack)
```bash
docker-compose up
```

This will start:
- MongoDB on port 27017
- Mongo Express (UI) on port 8081
- Backend on port 4000

## Troubleshooting

### Server won't start
- Check if MongoDB is running: `docker ps | grep mongo`
- Check if port 4000 is available: `lsof -i :4000`
- Check backend logs for connection errors

### MongoDB connection issues
- Verify MongoDB is accessible: `docker ps`
- Check connection string in `.env` files
- Restart MongoDB: `docker restart expenses_mongodb`




