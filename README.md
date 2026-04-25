# AJRA Tex Web-Based Analytics System

A complete, production-level full-stack analytics platform for textile manufacturing.

## 🚀 Tech Stack
- **Frontend**: React.js, Tailwind CSS (Dark Theme), Framer Motion, Recharts
- **Backend**: Node.js, Express.js, MySQL
- **Auth**: JWT, BcryptJS
- **Reports**: jsPDF, JSON2CSV

## 📂 Project Structure
- `/frontend`: React application (Vite)
- `/backend`: Node.js/Express API
- `/database`: SQL schema and seed data

## ⚙️ Setup Instructions

### 1. Database Setup
- Install MySQL if not already installed.
- Create a database named `ajra_tex_db`.
- Execute the SQL script located at `database/schema.sql` to create tables and seed data.

### 2. Backend Setup
- Navigate to the `backend` directory.
- Install dependencies: `npm install`.
- Update `.env` with your MySQL credentials:
  ```
  DB_HOST=localhost
  DB_USER=root
  DB_PASSWORD=your_password
  DB_NAME=ajra_tex_db
  JWT_SECRET=ajra_tex_secret_key_2026
  ```
- Start the server: `npm run dev`.

### 3. Frontend Setup
- Navigate to the `frontend` directory.
- Install dependencies: `npm install`.
- Start the development server: `npm run dev`.
- Access the app at `http://localhost:3000`.

## 👤 Credentials
- You can create your own account using the Signup page.
- Select "Admin" role for dashboard access or "User" for product purchase view.

## 📊 Features
- **Admin Dashboard**: Real-time KPIs, 8+ interactive charts, low stock alerts.
- **Inventory System**: Add stock entries with automatic calculation of good quantity.
- **Product View**: Stock status monitoring (In Stock, Low Stock, Out of Stock).
- **Reports**: Dynamic filtering and export to PDF/CSV.
- **Auth**: Role-based access control with secure JWT tokens.
