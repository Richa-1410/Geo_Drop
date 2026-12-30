import { Link, useLocation } from "react-router-dom";
import {
  Compass,
  Archive,
  Navigation,
  LogOut,
  LogIn,
  Sprout,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLocationContext } from "../context/LocationContext";
import { useSocket } from "../context/SocketContext";

export default function Navbar() {
  const { pathname } = useLocation();
  const { user, logout, setAuthModalOpen } = useAuth();
  const { isSimulating, toggleSimulation } = useLocationContext();
  const { isConnected } = useSocket();

  return (
    <header className="sticky top-0 z-30 border-b border-forest-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        {/* Brand + Live Status */}
        <div className="flex items-center gap-3">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-600 text-white shadow-sm transition group-hover:bg-forest-700">
              <Sprout className="h-5 w-5" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-forest-950">
              Geo<span className="text-forest-600">Drop</span>
            </span>
          </Link>

          <span
            title={
              isConnected
                ? "Realtime Socket.IO + MongoDB Atlas connected"
                : "Reconnecting to backend server..."
            }
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
              isConnected
                ? "bg-forest-100 text-forest-800"
                : "bg-amber-100 text-amber-800"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isConnected ? "bg-forest-500 animate-pulse" : "bg-amber-500"
              }`}
            />
            {isConnected ? "Live" : "Connecting..."}
          </span>
        </div>

        {/* Clean 2-Tab Navigation */}
        <nav className="flex items-center gap-1 rounded-xl bg-forest-50 p-1 border border-forest-200/70">
          <Link
            to="/"
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${
              pathname === "/"
                ? "bg-forest-600 text-white shadow-sm"
                : "text-forest-800 hover:bg-forest-100"
            }`}
          >
            <Compass className="h-4 w-4" />
            Explore Map
          </Link>
          <Link
            to="/vault"
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${
              pathname === "/vault"
                ? "bg-forest-600 text-white shadow-sm"
                : "text-forest-800 hover:bg-forest-100"
            }`}
          >
            <Archive className="h-4 w-4" />
            My Vault
          </Link>
        </nav>

        {/* Right Controls: Simple Demo Toggle + Auth */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleSimulation}
            title="Turn on Demo GPS mode to test 50m unlocking during your viva"
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              isSimulating
                ? "border-forest-600 bg-forest-100 text-forest-900"
                : "border-forest-200 bg-white text-forest-700 hover:bg-forest-50"
            }`}
          >
            <Navigation
              className={`h-3.5 w-3.5 ${
                isSimulating ? "text-forest-600" : "text-forest-500"
              }`}
            />
            <span>Simulate Location: {isSimulating ? "ON" : "OFF"}</span>
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-forest-200 bg-forest-50 py-1 pl-1.5 pr-3 text-xs font-semibold text-forest-900">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-forest-600 text-[10px] font-bold text-white uppercase">
                  {user.name?.charAt(0) || "U"}
                </span>
                {user.name}
              </span>
              <button
                type="button"
                onClick={logout}
                className="flex items-center gap-1 rounded-xl border border-forest-200 bg-white px-3 py-1.5 text-xs font-semibold text-forest-800 hover:bg-forest-50 transition"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="flex items-center gap-1.5 rounded-xl bg-forest-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-forest-700 transition"
            >
              <LogIn className="h-3.5 w-3.5" />
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
