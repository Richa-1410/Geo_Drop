# GeoDrop — Location & Time-Locked Digital Time Capsules (MERN)

**Live Demo:** [https://geodrop-tbzd.onrender.com](https://geodrop-tbzd.onrender.com)

**GeoDrop** is a lightweight full-stack MERN application where users drop digital Time Capsules (secret notes, memories, wishes, and photo links) at real-world map coordinates. A receiver can only unlock a capsule when:
1. They are physically within a **50-meter radius** of the drop point (verified by **MongoDB `2dsphere` `$geoNear` aggregation**), **AND**
2. The capsule's **unlock date/time** has arrived.

Built specifically to run smoothly on low-RAM hardware (React + Vite + Tailwind CSS + Leaflet/OpenStreetMap + MongoDB Atlas).

---

## Folder Structure

```text
geodrop/
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── config/db.js            # MongoDB Atlas connection
│       ├── middleware/auth.js      # JWT auth protection
│       ├── models/
│       │   ├── User.js
│       │   └── Capsule.js          # GeoJSON Point + 2dsphere index
│       ├── routes/
│       │   ├── authRoutes.js       # /api/auth/register, login, me
│       │   └── capsuleRoutes.js    # /api/capsules/nearby, vault, :id/unlock
│       └── server.js
└── frontend/
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── api/client.js
        ├── context/
        │   ├── AuthContext.jsx
        │   └── LocationContext.jsx # Real GPS + Simulate Location dev mode
        ├── components/
        │   ├── Navbar.jsx
        │   ├── AuthModal.jsx
        │   ├── DropCapsuleModal.jsx
        │   └── CapsuleDetailDrawer.jsx
        └── pages/
            ├── ExploreMapPage.jsx
            └── MyVaultPage.jsx
```

---

## Setup Instructions

### 1. Configure MongoDB Atlas (Backend)
1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. In **Network Access**, allow your IP (or `0.0.0.0/0` for college demo Wi-Fi).
3. Copy `backend/.env.example` to `backend/.env` and paste your Atlas URI:
   ```env
   PORT=5000
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/geodrop?retryWrites=true&w=majority
   JWT_SECRET=your_secret_key
   CLIENT_URL=http://localhost:5173
   ```
4. Install and start the backend:
   ```bash
   cd backend
   npm install
   npm run dev
   ```

### 2. Start the Frontend (Vite)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

> **Windows PowerShell Tip:** If `npm` shows `running scripts is disabled on this system`, either use `npm.cmd install` / `npm.cmd run dev`, or run `Set-ExecutionPolicy RemoteSigned -Scope CurrentUser` once in PowerShell.

---

## Viva Demo Guide (Simulate Location Toggle)
1. Sign in or register a quick account.
2. Click **"Seed Demo Capsules"** on the Explore Map toolbar (or click anywhere on the map to drop your own with **"Ready Now (Demo)"** unlock time).
3. Try unlocking a capsule outside 50m — the backend rejects it with the exact distance in meters.
4. Click **"Simulate Location: OFF"** in the top navbar to turn it **ON**.
5. Either click **"Teleport Here (Demo)"** inside the capsule card (or **"Demo Teleport"** from **My Vault**), or switch to **"Click Map: Move My GPS"** and walk inside the green 50m dashed circle.
6. Click **"Unlock Capsule"** to verify the live `$geoNear` unlock!

---

## One-Click Windows Launcher & Docs
- **Double-click `start-geodrop.bat`** on Windows to launch both Backend + Frontend and open `http://localhost:5173`.
- **Unit Tests:** Run `npm.cmd test` inside `backend/` (`9` tests) and `frontend/` (`6` tests).
- **Documentation:**
  - [Architecture](docs/ARCHITECTURE.md)
  - [Database Schema](docs/DATABASE_SCHEMA.md)
  - [API Reference](docs/API_REFERENCE.md)
  - [Viva Demo Script](docs/DEMO_SCRIPT.md)
  - [Viva Q&A](docs/VIVA_QA.md)
  - [Tech Stack](docs/TECH_STACK.md)
  - [Security Design](docs/SECURITY.md)
  - [Deployment Guide](docs/DEPLOYMENT.md)
  - [Troubleshooting FAQ](docs/TROUBLESHOOTING.md)
