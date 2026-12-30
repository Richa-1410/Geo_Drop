# GeoDrop System Architecture

## 1. High-Level Flow

```mermaid
flowchart LR
    A["React + Vite + Leaflet UI"] -->|"1. Browser GPS or Simulate Mode"| B["LocationContext"]
    A -->|"2. REST + JWT (Axios)"| C["Express API Server"]
    C -->|"3. Auth Middleware"| D["authRoutes (/api/auth)"]
    C -->|"4. Geospatial Queries"| E["capsuleRoutes (/api/capsules)"]
    E -->|"5. $geoNear (2dsphere <= 50m)"| F["MongoDB Atlas"]
```

## 2. How the 50-Meter Unlock Works
1. Each capsule stores coordinates as a GeoJSON `Point` (`[longitude, latitude]`).
2. `Capsule.js` creates a **`2dsphere`** geospatial index on `location`.
3. When a receiver clicks **Unlock Capsule**, the backend executes:
   - `Capsule.aggregate([{ $geoNear: { near: { type: "Point", coordinates: [lng, lat] }, distanceField: "distanceMeters", maxDistance: 50, spherical: true, query: { _id } } }])`
   - Verifies `new Date() >= capsule.unlockAt`.
   - Verifies optional `recipientEmail` access.
4. Only when **both** proximity (`<= 50m`) and timestamp (`>= unlockAt`) pass does the backend reveal `secretMessage` and `photoUrl` and record the user in `unlockedBy`.

## 3. Why This Stack Fits 4GB RAM Hardware
- **Vite** builds and hot-reloads in milliseconds compared to Create React App (Webpack).
- **Leaflet + OpenStreetMap** requires zero billing keys and renders lightweight raster tiles.
- **MongoDB Atlas** offloads database memory and `2dsphere` indexing to the cloud.
