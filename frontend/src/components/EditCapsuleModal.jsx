import { useState } from "react";
import { X, Save } from "lucide-react";
import apiClient from "../api/client";

function toLocalInputValue(isoDate) {
  const date = new Date(isoDate);
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function EditCapsuleModal({ capsule, onClose, onUpdated }) {
  const [title, setTitle] = useState(capsule?.title || "");
  const [secretMessage, setSecretMessage] = useState(
    capsule?.secretMessage || ""
  );
  const [locationLabel, setLocationLabel] = useState(
    capsule?.locationLabel || ""
  );
  const [photoUrl, setPhotoUrl] = useState(capsule?.photoUrl || "");
  const [unlockAt, setUnlockAt] = useState(() =>
    capsule?.unlockAt ? toLocalInputValue(capsule.unlockAt) : ""
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  if (!capsule) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const res = await apiClient.patch(`/capsules/${capsule.id}`, {
        title,
        secretMessage,
        locationLabel,
        photoUrl,
        unlockAt: new Date(unlockAt).toISOString(),
      });
      onUpdated(res.data.capsule);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update capsule.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-forest-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-forest-950">
            Edit Time Capsule
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-forest-700 hover:bg-forest-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-forest-900">
              Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-forest-200 bg-forest-50/40 px-3 py-2 text-sm outline-none focus:border-forest-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-forest-900">
              Secret Message
            </label>
            <textarea
              required
              rows={3}
              value={secretMessage}
              onChange={(e) => setSecretMessage(e.target.value)}
              className="w-full rounded-xl border border-forest-200 bg-forest-50/40 px-3 py-2 text-sm outline-none focus:border-forest-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-forest-900">
              Spot Label
            </label>
            <input
              type="text"
              value={locationLabel}
              onChange={(e) => setLocationLabel(e.target.value)}
              className="w-full rounded-xl border border-forest-200 bg-forest-50/40 px-3 py-2 text-sm outline-none focus:border-forest-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-forest-900">
              Photo URL
            </label>
            <input
              type="url"
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
              className="w-full rounded-xl border border-forest-200 bg-forest-50/40 px-3 py-2 text-sm outline-none focus:border-forest-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-forest-900">
              Unlock Date & Time
            </label>
            <input
              type="datetime-local"
              required
              value={unlockAt}
              onChange={(e) => setUnlockAt(e.target.value)}
              className="w-full rounded-xl border border-forest-200 bg-forest-50/40 px-3 py-2 text-sm outline-none focus:border-forest-500 focus:bg-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-forest-200 px-4 py-2 text-xs font-semibold text-forest-800 hover:bg-forest-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-1.5 rounded-xl bg-forest-600 px-4 py-2 text-xs font-bold text-white hover:bg-forest-700 disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
