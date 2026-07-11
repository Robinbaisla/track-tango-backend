# Track Tango - Travel Partner Finder API (Backend)

The backend service for Track Tango, built using Node.js, Express, and MongoDB (Mongoose). It handles authentication, trip discovery, booking, connection matching, chat messages, travel plans, and admin stats.

## Prerequisites

- **Node.js**: v18.x or higher
- **MongoDB**: Local community server (running on port `27017`) or a MongoDB Atlas URI.

## Environment Variables

Create a `.env` file in the root of the `backend/` directory.

```ini
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://127.0.0.1:27017/tracktango

# Authentication Security
JWT_SECRET=track-tango-jwt-secret-change-in-production-2026
JWT_EXPIRES_IN=7d

# CORS Setup
FRONTEND_URL=http://localhost:3000
```

## Setup & Running Instructions

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Database Setup**:
   Ensure your local MongoDB instance is running. If using MongoDB Atlas, replace `MONGODB_URI` in `.env` with your connection string.

3. **Seed Database**:
   Seed the database with sample users, trips, and travel plans:
   ```bash
   npm run seed
   ```

4. **Run Development Server**:
   Starts the server with hot-reload enabled (`node --watch`):
   ```bash
   npm run dev
   ```
   The API will be live at `http://localhost:5000/api`.

5. **Run Production Server**:
   ```bash
   npm start
   ```

## Key API Endpoints

- `GET /api/health` - Check backend health status
- `POST /api/auth/signup` - Register standard users
- `POST /api/auth/login` - User login
- `GET /api/trips` - Retrieve all available travel trips
- `POST /api/trips` - Add a new trip (Admin restricted)
