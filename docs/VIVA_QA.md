# GeoDrop End-Sem Viva Q&A Prep

1. **Why did you use MongoDB `2dsphere` instead of calculating distance in JavaScript only?**
   - `2dsphere` indexes spherical geometry on Earth directly in MongoDB Atlas. Using `$geoNear` lets the database filter and measure geodesic distance accurately and scale without loading all capsules into Node.js memory.

2. **Why is `[longitude, latitude]` stored in that order in MongoDB?**
   - GeoJSON RFC 7946 specifies `[longitude, latitude]` (`[x, y]`), whereas Leaflet displays `[latitude, longitude]`.

3. **How do you prevent users from inspecting the secret message in DevTools before unlocking?**
   - `GET /api/capsules/nearby` strips `secretMessage` and `photoUrl` (`null`) on the server unless `unlockedBy` contains the authenticated user. The secret is only sent after `POST /api/capsules/:id/unlock` verifies both distance and time on the backend.

4. **Why React + Vite instead of Create React App?**
   - CRA is deprecated and runs heavy Webpack bundling that struggles on 4GB RAM systems. Vite uses native ES modules in dev and Rollup for fast production builds (~2–3 seconds).

5. **Why Leaflet + OpenStreetMap instead of Google Maps?**
   - Leaflet + OSM is open-source, lightweight, and requires no credit card or API billing setup.

6. **How does the "Simulate Location" toggle work for viva demos?**
   - `LocationContext` normally reads `navigator.geolocation.watchPosition`. When **Simulate Location** is toggled ON, it swaps `activePosition` to `simulatedPosition`, allowing instant teleportation to any capsule or clicking on the map to test inside vs. outside the 50m radius.
