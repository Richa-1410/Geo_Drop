# 2-Minute End-Sem Viva Demo Script

1. **Introduction (20 sec):**
   - "GeoDrop is a MERN Time Capsule app where secrets stay locked to both a **50-meter GPS geofence** and a **future unlock timestamp**."
2. **Show Map & Drop Pin (30 sec):**
   - Open `http://localhost:5173`, show the green **50m dashed unlock circle** on OpenStreetMap.
   - Click **Seed Demo Capsules** (or click anywhere on the map to drop a new pin).
3. **Prove Distance Lock (30 sec):**
   - Click a capsule outside 50m and click **Unlock Capsule**.
   - Show the `403` response from MongoDB `$geoNear`: *"You are Xm away. Move within 50m!"*
4. **Live Unlock with Simulate Location (40 sec):**
   - Toggle **Simulate Location: ON** in the navbar.
   - Click **Teleport Here (Demo)** -> click **Unlock Capsule** -> show revealed secret & **My Vault** (`Dropped by Me` and `Unlocked by Me`).
