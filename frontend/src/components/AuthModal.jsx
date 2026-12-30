import { useState } from "react";
import { X, Sprout, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function AuthModal() {
  const { authModalOpen, setAuthModalOpen, login, register } = useAuth();
  const [mode, setMode] = useState("login"); // login | register
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!authModalOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-forest-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-100 text-forest-700">
              <Sprout className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-bold text-forest-950">
              {mode === "login" ? "Welcome back to GeoDrop" : "Create GeoDrop Account"}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setAuthModalOpen(false)}
            className="rounded-lg p-1.5 text-forest-700 hover:bg-forest-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-2 text-sm text-forest-700">
          {mode === "login"
            ? "Sign in to drop capsules, unlock nearby secrets, and access My Vault."
            : "Join GeoDrop to leave location-locked memories on the map."}
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {mode === "register" && (
            <div>
              <label className="block text-xs font-semibold text-forest-900 mb-1">
                Your Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Aarav Sharma"
                className="w-full rounded-xl border border-forest-200 bg-forest-50/40 px-3.5 py-2 text-sm outline-none focus:border-forest-500 focus:bg-white"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-forest-900 mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@college.edu"
              className="w-full rounded-xl border border-forest-200 bg-forest-50/40 px-3.5 py-2 text-sm outline-none focus:border-forest-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-forest-900 mb-1">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded-xl border border-forest-200 bg-forest-50/40 py-2 pl-3.5 pr-10 text-sm outline-none focus:border-forest-500 focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-forest-600 hover:bg-forest-100"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-forest-600 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-forest-700 disabled:opacity-60 transition"
          >
            {submitting
              ? "Please wait..."
              : mode === "login"
                ? "Sign In"
                : "Create Account"}
          </button>
        </form>

        <div className="mt-4 text-center text-xs text-forest-700">
          {mode === "login" ? (
            <>
              New to GeoDrop?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError("");
                }}
                className="font-bold text-forest-700 underline hover:text-forest-900"
              >
                Create an account
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
                className="font-bold text-forest-700 underline hover:text-forest-900"
              >
                Sign in instead
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
