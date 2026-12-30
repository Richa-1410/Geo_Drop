import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Compass,
  Archive,
  Navigation,
  LogOut,
  LogIn,
  Sprout,
  HelpCircle,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLocationContext } from "../context/LocationContext";
import VivaDemoGuideModal from "./VivaDemoGuideModal";

export default function Navbar() {
  const { pathname } = useLocation();
  const { user, logout, setAuthModalOpen } = useAuth();
  const { isSimulating, toggleSimulation, activePosition } =
    useLocationContext();
  const [guideOpen, setGuideOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-forest-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-600 text-white shadow-sm transition group-hover:bg-forest-700">
            <Sprout className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-forest-950">
              Geo<span className="text-forest-600">Drop</span>
            </span>
            <p className="text-[11px] font-medium text-forest-700/80 leading-none">
              50m Geo Time Capsules
            </p>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="flex items-center gap-1.5 rounded-xl bg-forest-50 p-1 border border-forest-200/70">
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

        {/* Right Controls: Viva Dev Toggle + Auth */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setGuideOpen(true)}
            title="Open Viva Demo Guide"
            className="flex items-center gap-1 rounded-xl border border-forest-200 bg-forest-50 px-2.5 py-1.5 text-xs font-semibold text-forest-800 hover:bg-forest-100 transition"
          >
            <HelpCircle className="h-3.5 w-3.5 text-forest-600" />
            <span className="hidden sm:inline">Viva Guide</span>
          </button>

          <button
            type="button"
            onClick={toggleSimulation}
            title="Toggle Demo Simulation Mode to test 50m radius unlock during viva"
            className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              isSimulating
                ? "border-forest-600 bg-forest-100 text-forest-900 shadow-sm"
                : "border-forest-200 bg-white text-forest-700 hover:bg-forest-50"
            }`}
          >
            <Navigation
              className={`h-3.5 w-3.5 ${
                isSimulating ? "text-forest-600 animate-pulse" : "text-forest-500"
              }`}
            />
            <span>Simulate Location: {isSimulating ? "ON" : "OFF"}</span>
            <span className="hidden sm:inline rounded-md bg-forest-950/5 px-1.5 py-0.5 font-mono text-[10px] text-forest-800">
              {activePosition.lat.toFixed(4)}, {activePosition.lng.toFixed(4)}
            </span>
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <span className="hidden md:inline-block rounded-lg bg-forest-100 px-2.5 py-1 text-xs font-semibold text-forest-800">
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
              className="flex items-center gap-1.5 rounded-xl bg-forest-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-forest-700 transition"
            >
              <LogIn className="h-3.5 w-3.5" />
              Sign In
            </button>
          )}
        </div>
      </div>
      <VivaDemoGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
    </header>
  );
}
