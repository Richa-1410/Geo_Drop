# GeoDrop REST API Reference

Base URL (local): `http://localhost:5000/api`

## Health Check
- `GET /health` — Returns `{ status: "ok", app: "GeoDrop API" }`.

## Authentication
- `POST /auth/register` — Body: `{ name, email, password }` -> Returns `{ token, user }`.
- `POST /auth/login` — Body: `{ email, password }` -> Returns `{ token, user }`.
- `GET /auth/me` *(Bearer token)* — Returns current user profile.

## Capsules
- `GET /capsules/nearby?lat=28.6139&lng=77.2090&radius=50000`
  - Optional auth. Returns nearby pins with `secretMessage: null` until unlocked.
- `GET /capsules/vault` *(Bearer token)*
  - Returns `{ created: [...], unlocked: [...] }` for **My Vault**.
- `POST /capsules` *(Bearer token)*
  - Body: `{ title, secretMessage, photoUrl?, category?, lat, lng, locationLabel?, unlockAt, recipientEmail? }`.
- `POST /capsules/seed-demo` *(Bearer token)*
  - Body: `{ lat, lng }` — Drops 2 demo capsules (~25m ready now, ~160m future-locked).
- `POST /capsules/:id/unlock` *(Bearer token)*
  - Body: `{ lat, lng }`
  - `200 OK`: `{ unlocked: true, distanceMeters, capsule }`
  - `403 Forbidden`: `TOO_FAR`, `TIME_LOCKED`, or `WRONG_RECIPIENT`.
- `DELETE /capsules/:id` *(Bearer token, creator only)* — Deletes a capsule.
