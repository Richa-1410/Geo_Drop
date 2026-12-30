import { useState } from "react";
import {
  X,
  MapPin,
  Sparkles,
  Users,
  UserCheck,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import apiClient from "../api/client";

function formatLocalInputDate(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function DropCapsuleModal({ coords, onClose, onCreated }) {
  const [title, setTitle] = useState("");
  const [secretMessage, setSecretMessage] = useState("");
  const [unlockAt, setUnlockAt] = useState(() =>
    formatLocalInputDate(new Date(Date.now() - 60000))
  );
  const [audience, setAudience] = useState("public"); // public | private
  const [recipientEmail, setRecipientEmail] = useState("");
  const [showMore, setShowMore] = useState(false);
  const [category, setCategory] = useState("memory");
  const [photoUrl, setPhotoUrl] = useState("");
  const [locationLabel, setLocationLabel] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!coords) return null;

  function applyQuickTime(offsetMinutes) {
    setUnlockAt(
      formatLocalInputDate(new Date(Date.now() + offsetMinutes * 60000))
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await apiClient.post("/capsules", {
        title,
        category,
        secretMessage,
        photoUrl,
        locationLabel,
        recipientEmail: audience === "private" ? recipientEmail : "",
        unlockAt: new Date(unlockAt).toISOString(),
        lat: coords.lat,
        lng: coords.lng,
      });
      onCreated(res.data.capsule);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Could not drop Time Capsule.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/40 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-forest-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-100 text-forest-700">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-forest-950">
                Drop Time Capsule
              </h2>
              <p className="text-[11px] text-forest-700">
                Sealed to this spot (50m radius) + unlock time
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-forest-700 hover:bg-forest-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-forest-900">
              Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Surprise Note for Priya"
              className="w-full rounded-xl border border-forest-200 bg-forest-50/40 px-3.5 py-2 text-sm outline-none focus:border-forest-500 focus:bg-white"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="block text-xs font-semibold text-forest-900">
                Secret Note *
              </label>
              <span className="text-[11px] text-forest-600">
                {secretMessage.length}/2000
              </span>
            </div>
            <textarea
              required
              maxLength={2000}
              rows={3}
              value={secretMessage}
              onChange={(e) => setSecretMessage(e.target.value)}
              placeholder="Write your secret message or memory..."
              className="w-full rounded-xl border border-forest-200 bg-forest-50/40 px-3.5 py-2 text-sm outline-none focus:border-forest-500 focus:bg-white"
            />
          </div>

          {/* Clear "Who can unlock?" picker */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-forest-900">
              Who can unlock this capsule?
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setAudience("public")}
                className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                  audience === "public"
                    ? "border-forest-600 bg-forest-50 text-forest-900"
                    : "border-forest-200 bg-white text-forest-700 hover:bg-forest-50/50"
                }`}
              >
                <Users className="h-3.5 w-3.5" />
                Anyone Nearby
              </button>
              <button
                type="button"
                onClick={() => setAudience("private")}
                className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                  audience === "private"
                    ? "border-forest-600 bg-forest-50 text-forest-900"
                    : "border-forest-200 bg-white text-forest-700 hover:bg-forest-50/50"
                }`}
              >
                <UserCheck className="h-3.5 w-3.5" />
                Specific Friend
              </button>
            </div>

            {audience === "private" && (
              <div className="mt-2">
                <input
                  type="email"
                  required
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  placeholder="Enter your friend's account email..."
                  className="w-full rounded-xl border border-forest-300 bg-forest-50/50 px-3.5 py-2 text-sm outline-none focus:border-forest-600 focus:bg-white"
                />
                <p className="mt-1 text-[11px] text-forest-700">
                  Only this email can unlock it (when signed in within 50m).
                </p>
              </div>
            )}
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-semibold text-forest-900">
                Unlock Time *
              </label>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => applyQuickTime(-1)}
                  className="rounded-md bg-forest-100 px-2 py-0.5 text-[10px] font-bold text-forest-800 hover:bg-forest-200"
                >
                  Unlock Now
                </button>
                <button
                  type="button"
                  onClick={() => applyQuickTime(60)}
                  className="rounded-md bg-forest-50 px-2 py-0.5 text-[10px] font-semibold text-forest-700 hover:bg-forest-100"
                >
                  +1 Hr
                </button>
                <button
                  type="button"
                  onClick={() => applyQuickTime(60 * 24 * 7)}
                  className="rounded-md bg-forest-50 px-2 py-0.5 text-[10px] font-semibold text-forest-700 hover:bg-forest-100"
                >
                  +7 Days
                </button>
              </div>
            </div>
            <input
              type="datetime-local"
              required
              value={unlockAt}
              onChange={(e) => setUnlockAt(e.target.value)}
              className="w-full rounded-xl border border-forest-200 bg-forest-50/40 px-3.5 py-2 text-sm outline-none focus:border-forest-500 focus:bg-white"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowMore((prev) => !prev)}
            className="flex w-full items-center justify-between rounded-xl border border-forest-100 bg-forest-50/60 px-3 py-2 text-xs font-semibold text-forest-800 hover:bg-forest-100/70"
          >
            <span>Add photo link or spot name (optional)</span>
            {showMore ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>

          {showMore && (
            <div className="space-y-2.5 rounded-xl border border-forest-100 bg-forest-50/40 p-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-forest-900">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-lg border border-forest-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-forest-500"
                  >
                    <option value="memory">Memory</option>
                    <option value="secret">Secret</option>
                    <option value="wish">Wish</option>
                    <option value="note">Note</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-forest-900">
                    Spot Name
                  </label>
                  <input
                    type="text"
                    value={locationLabel}
                    onChange={(e) => setLocationLabel(e.target.value)}
                    placeholder="e.g., Library Bench"
                    className="w-full rounded-lg border border-forest-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-forest-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-forest-900">
                  Photo URL
                </label>
                <input
                  type="url"
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full rounded-lg border border-forest-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-forest-500"
                />
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-forest-200 px-4 py-2 text-sm font-semibold text-forest-800 hover:bg-forest-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-1.5 rounded-xl bg-forest-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-forest-700 disabled:opacity-60 transition"
            >
              <Sparkles className="h-4 w-4" />
              {submitting ? "Dropping..." : "Drop Capsule"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
