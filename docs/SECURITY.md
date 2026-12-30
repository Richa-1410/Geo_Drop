# Security & Privacy Design

1. **Server-Side Secret Sealing:**
   - `GET /api/capsules/nearby` returns `secretMessage: null` and `photoUrl: null` unless the authenticated user has already unlocked the capsule.
2. **Backend Geospatial Authority:**
   - Client-side Haversine distance is only for UI display. Actual unlocking runs exclusively inside MongoDB Atlas via `$geoNear` (`maxDistance: 50`).
3. **Password & Token Hygiene:**
   - Passwords are hashed using `bcryptjs` (`10` salt rounds) and never returned in API responses.
   - JWT tokens expire after 7 days; `.env` is excluded via `.gitignore`.
4. **Creator-Only Mutations:**
   - `PATCH /api/capsules/:id` and `DELETE /api/capsules/:id` verify `capsule.creator === req.user._id`.
