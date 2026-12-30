import { useState } from "react";
import { X, MapPin, Clock, Sparkles } from "lucide-react";
import apiClient from "../api/client";

function formatLocalInputDate(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function DropCapsuleModal({ coords, onClose, onCreated }) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("memory");
  const [secretMessage, setSecretMessage] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [locationLabel, setLocationLabel] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [unlockAt, setUnlockAt] = useState(() =>
    formatLocalInputDate(new Date(Date.now() + 60 * 60 * 1000))
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!coords) return null;

  function applyQuickTime(offsetMinutes) {
    setUnlockAt(formatLocalInputDate(new Date(Date.now() + offsetMinutes * 60000)));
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
        recipientEmail,
        unlockAt: new Date(unlockAt).toISOString(),
        lat: coords.lat,
        lng: coords.lng,
      });
      onCreated(res.data.capsule);
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not create Time Capsule."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/40 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-forest-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-100 text-forest-700">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-forest-950">
                Drop a Time Capsule
              </h2>
              <p className="text-xs font-mono text-forest-700">
                Pin: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)} (50m unlock zone)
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
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-forest-900 mb-1">
                Capsule Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Library Rooftop Note"
                className="w-full rounded-xl border border-forest-200 bg-forest-50/40 px-3.5 py-2 text-sm outline-none focus:border-forest-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-forest-900 mb-1">
                Type
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-forest-200 bg-forest-50/40 px-3 py-2 text-sm outline-none focus:border-forest-500 focus:bg-white"
              >
                <option value="memory">Memory</option>
                <option value="secret">Secret</option>
                <option value="wish">Future Wish</option>
                <option value="note">Quick Note</option>
              </select>
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="block text-xs font-semibold text-forest-900">
                Secret Message *
              </label>
              <span className="text-[11px] font-medium text-forest-600">
                {secretMessage.length}/2000
              </span>
            </div>
            <textarea
              required
              maxLength={2000}
              rows={3}
              value={secretMessage}
              onChange={(e) => setSecretMessage(e.target.value)}
              placeholder="Write the message that stays sealed until the receiver is within 50m and the unlock date arrives..."
              className="w-full rounded-xl border border-forest-200 bg-forest-50/40 px-3.5 py-2 text-sm outline-none focus:border-forest-500 focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-forest-900 mb-1">
                Spot Name (Optional)
              </label>
              <input
                type="text"
                value={locationLabel}
                onChange={(e) => setLocationLabel(e.target.value)}
                placeholder="e.g., Central Lawn Bench"
                className="w-full rounded-xl border border-forest-200 bg-forest-50/40 px-3.5 py-2 text-sm outline-none focus:border-forest-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-forest-900 mb-1">
                Photo Link (Optional URL)
              </label>
              <input
                type="url"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full rounded-xl border border-forest-200 bg-forest-50/40 px-3.5 py-2 text-sm outline-none focus:border-forest-500 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="flex items-center gap-1 text-xs font-semibold text-forest-900">
                <Clock className="h-3.5 w-3.5 text-forest-600" />
                Unlock Date & Time *
              </label>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => applyQuickTime(-1)}
                  className="rounded-md bg-forest-100 px-2 py-0.5 text-[10px] font-bold text-forest-800 hover:bg-forest-200"
                >
                  Ready Now (Demo)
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

          <div>
            <label className="block text-xs font-semibold text-forest-900 mb-1">
              Target Receiver Email (Optional — leave blank for anyone nearby)
            </label>
            <input
              type="email"
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
              placeholder="friend@example.com"
              className="w-full rounded-xl border border-forest-200 bg-forest-50/40 px-3.5 py-2 text-sm outline-none focus:border-forest-500 focus:bg-white"
            />
          </div>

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
