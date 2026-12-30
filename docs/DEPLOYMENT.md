# Deployment Guide (MongoDB Atlas + Render + Vercel)

## 1. MongoDB Atlas Setup
1. Create a free M0 cluster on MongoDB Atlas.
2. Create a database user and add `0.0.0.0/0` in Network Access.
3. Copy your `MONGODB_URI` connection string.

## 2. Backend (Render / Railway)
- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Environment variables:
  - `MONGODB_URI`
  - `JWT_SECRET`
  - `CLIENT_URL` (your deployed Vercel frontend URL)

## 3. Frontend (Vercel)
- Root directory: `frontend`
- Framework preset: `Vite`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable:
  - `VITE_API_URL=https://your-backend-url.onrender.com/api`
