# Track Tango - Backend API

This is the backend for Track Tango. Follow these step-by-step instructions to set this up on a NEW laptop.

## Step 1: Install Prerequisites
- **Node.js**: Install v18.x or higher.
- **MongoDB**: Install MongoDB Community Server locally (with MongoDB Compass) OR create a free cluster on MongoDB Atlas.

## Step 2: Set Up Environment Variables (.env)
Create a new file named `.env` in the root of the `backend/` folder and paste the following content into it:

```ini
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration (Local MongoDB URL)
# If you are using MongoDB Atlas, replace this URL with your Atlas Connection String
MONGODB_URI=mongodb://127.0.0.1:27017/tracktango

# Authentication Security
JWT_SECRET=track-tango-jwt-secret-change-in-production-2026
JWT_EXPIRES_IN=7d

# CORS Setup
FRONTEND_URL=http://localhost:3000
```

## Step 3: Install Dependencies
Open your terminal inside the `backend` folder and run:
```bash
npm install
```

## Step 4: Seed Database (IMPORTANT NOTE FOR NEW LAPTOP)
> **Note:** On a new laptop, your MongoDB database will be completely empty. To populate it with sample trips, users, and most importantly, your **Admin Credentials**, you MUST run the seed command before starting the server.

Run this command in the `backend` terminal:
```bash
npm run seed
```

This will automatically create the following accounts for you to test with:
- **Admin Login:** `admin@tracktango.com` / `admin123`
- **User Login:** `rahul@example.com` / `password123`

## Step 5: Start up the Server
Now start the development server:
```bash
npm run dev
```
The backend API will now be running on `http://localhost:5000/api`. Next, set up the frontend!

## Key API Endpoints
- `GET /api/health` - Check backend health status
- `POST /api/auth/signup` - Register standard users
- `POST /api/auth/login` - User login
- `GET /api/trips` - Retrieve all available travel trips
- `POST /api/trips` - Add a new trip (Admin restricted)
