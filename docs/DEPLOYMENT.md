# Deployment Guide (Render + MongoDB Atlas)

GeoDrop uses a **single Render Web Service** architecture (`render.yaml`): Express serves both the `/api/*` + Socket.IO backend and the built Vite React frontend (`frontend/dist`), eliminating CORS issues on free hosting.

## 1. MongoDB Atlas Setup
1. Ensure your free M0 cluster is active and `0.0.0.0/0` is allowed in **Network Access** (so Render's dynamic IPs can connect).
2. Keep your `MONGODB_URI` ready (`mongodb+srv://...`).

## 2. Deploy on Render (1-Click Blueprint or Web Service)
1. Sign in to [Render](https://dashboard.render.com) with GitHub.
2. Click **New + → Blueprint** (or **Web Service**) and select `Richa-1410/Geo_Drop`.
3. Render automatically reads `render.yaml`:
   - **Build Command:** `npm run render-build`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
4. Paste `MONGODB_URI` when prompted (Render auto-generates `JWT_SECRET`).
5. Click **Deploy** and open your live `https://geodrop.onrender.com` URL!
