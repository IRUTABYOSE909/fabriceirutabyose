# FirstName_LastName_National_Practical_Exam_2026

Complete Stock Management System for StockHub Ltd in Kigali City, Rwanda.

## Technology

- Frontend: React.js, React Router DOM, Axios, Tailwind CSS
- Backend: Node.js, Express.js, MySQL2, JWT, bcryptjs, cors, dotenv, nodemon
- Database: MySQL using XAMPP

## Project Structure

```text
backend-project/
  src/config/database.js       # Auto creates SMS database, tables and admin account
  src/controllers/             # Request handlers
  src/models/                  # MySQL query helpers
  src/routes/                  # API routes
  src/middleware/              # JWT auth and error handling
  src/database/schema.sql      # Reference SQL script
frontend-project/
  src/components/              # Shared UI components
  src/context/AuthContext.jsx  # Login/logout state
  src/pages/                   # Login, Dashboard, Product, Warehouse, Transactions, Reports
  src/services/api.js          # Axios configuration
```

## XAMPP MySQL Setup

1. Open XAMPP Control Panel.
2. Click **Start** beside **MySQL**.
3. Confirm MySQL is running on port `3306`.
4. Keep the default XAMPP MySQL user:

```text
host: localhost
user: root
password:
port: 3306
database: SMS
```

The backend automatically creates the `SMS` database, required tables, relationships, and default admin user when it starts.

Default login:

```text
username: admin
password: admin123
```

## Install Dependencies

From the project root:

```bash
npm.cmd run install:all
```

Or install each project separately:

```bash
cd backend-project
npm.cmd install
```

```bash
cd frontend-project
npm.cmd install
```

## Run Backend

Open a terminal:

```bash
cd backend-project
npm.cmd run dev
```

Backend starts on:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/api/health
```

If port `5000` is already busy, the backend safely tries the next available port up to `5010`.

## Run Frontend

Open a second terminal:

```bash
cd frontend-project
npm.cmd run dev
```

Frontend starts on:

```text
http://localhost:3000
```

If port `3000` is busy, Vite chooses the next available port. The Axios client uses `http://localhost:5000/api` by default and can retry nearby backend ports when needed.

## How To Test

1. Start XAMPP MySQL.
2. Start the backend with `npm.cmd run dev` inside `backend-project`.
3. Start the frontend with `npm.cmd run dev` inside `frontend-project`.
4. Open `http://localhost:3000`.
5. Login with `admin` and `admin123`.
6. Add at least one product.
7. Add at least one warehouse.
8. Add an `IN` stock transaction.
9. Add an `OUT` stock transaction with a quantity lower than available stock.
10. Retrieve, update, and delete a transaction from the Transaction form.
11. Open Reports and generate daily, weekly, monthly, available stock, stock in, and stock out reports.
12. Use Print or Export on the Reports page.

## API Summary

All routes except login require this header:

```text
Authorization: Bearer <jwt-token>
```

Authentication:

```text
POST /api/auth/login
```

Product:

```text
POST /api/products
GET  /api/products
```

Warehouse:

```text
POST /api/warehouses
GET  /api/warehouses
```

Transactions:

```text
POST   /api/transactions
GET    /api/transactions
GET    /api/transactions/:id
PUT    /api/transactions/:id
DELETE /api/transactions/:id
```

Reports:

```text
GET /api/reports/daily?date=YYYY-MM-DD
GET /api/reports/weekly?startDate=YYYY-MM-DD
GET /api/reports/monthly?year=2026&month=5
GET /api/reports/available
GET /api/reports/stock-in?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
GET /api/reports/stock-out?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
```

## Notes

- Product and warehouse creation are insert-only, as required.
- Transaction add, retrieve, update and delete are handled only on the Transaction page.
- Stock quantity is automatically updated when transactions are added, updated or deleted.
- `OUT` transactions are blocked when quantity is greater than available stock.
- Change `JWT_SECRET` in `backend-project/.env` before production use.
