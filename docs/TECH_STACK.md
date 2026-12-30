# Tech Stack & 4GB RAM Hardware Justification

| Layer | Choice | Why Chosen |
| :--- | :--- | :--- |
| Frontend Bundler | **Vite 6** | Sub-second HMR and ~2.8s production builds vs heavy Webpack in CRA |
| UI Styling | **Tailwind CSS 3** | Zero-runtime utility CSS with custom greenish `forest-*` theme |
| Maps | **Leaflet + OpenStreetMap** | Free, open-source, no credit card or API billing required |
| Backend | **Node.js + Express 4** | Lightweight REST API with ESM modules |
| Database | **MongoDB Atlas (M0 Cloud)** | Zero local RAM overhead + native `2dsphere` `$geoNear` queries |
| Auth | **JWT + bcryptjs** | Stateless token auth with salted password hashing |
