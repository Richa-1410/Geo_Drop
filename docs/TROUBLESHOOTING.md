# GeoDrop Troubleshooting FAQ

1. **`npm` blocked in Windows PowerShell (`running scripts is disabled`)**
   - Use `npm.cmd` instead of `npm` (e.g., `npm.cmd run dev`), or double-click `start-geodrop.bat`.
2. **Backend exits with `Missing or placeholder MONGODB_URI`**
   - Copy `backend/.env.example` to `backend/.env` and set your MongoDB Atlas URI.
3. **Atlas connection timeout on college Wi-Fi**
   - In MongoDB Atlas → **Network Access**, make sure `0.0.0.0/0` is Active.
4. **Browser GPS shows default coordinates**
   - Browser Geolocation may be blocked on non-HTTPS or desktop PCs; toggle **Simulate Location: ON** in the navbar for testing.
