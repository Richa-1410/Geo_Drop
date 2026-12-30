import { useState } from "react";
import {
  X,
  Lock,
  Unlock,
  MapPin,
  Clock,
  Navigation,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Share2,
  Users,
  UserCheck,
} from "lucide-react";
import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useLocationContext } from "../context/LocationContext";
import CategoryBadge from "./CategoryBadge";
import {
  calculateDistanceMeters,
  formatDistance,
  formatUnlockCountdown,
} from "../utils/geo";

export default function CapsuleDetailDrawer({ capsule, onClose, onUnlocked }) {
  const { user, setAuthModalOpen } = useAuth();
  const { activePosition, isSimulating, teleportTo } = useLocationContext();
  const [unlocking, setUnlocking] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!capsule) return null;

  const [lng, lat] = capsule.location.coordinates;
  const liveDistance = calculateDistanceMeters(
    activePosition.lat,
    activePosition.lng,
    lat,
    lng
  );
  const withinRange = liveDistance <= 50;
  const timeReady = new Date() >= new Date(capsule.unlockAt);
  const isRevealed = Boolean(capsule.secretMessage);

  async function handleAttemptUnlock() {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }

    setUnlocking(true);
    setFeedback(null);
    try {
      const res = await apiClient.post(`/capsules/${capsule.id}/unlock`, {
        lat: activePosition.lat,
        lng: activePosition.lng,
      });
      setFeedback({
        type: "success",
        text: res.data.message || "Time Capsule unlocked!",
      });
      onUnlocked(res.data.capsule);
    } catch (err) {
      const msg =
        err.response?.data?.message || "Could not unlock this capsule.";
      setFeedback({ type: "error", text: msg });
    } finally {
      setUnlocking(false);
    }
  }

  function handleShareLink() {
    const shareUrl = `${window.location.origin}/?capsule=${capsule.id}`;
    navigator.clipboard?.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  }

  return (
    <div className="rounded-2xl border border-forest-200 bg-white p-5 shadow-lg">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-1.5">
            <CategoryBadge category={capsule.category} />
            {capsule.isAddressedToMe && (
              <span className="inline-flex items-center gap-1 rounded-full bg-forest-600 px-2 py-0.5 text-[10px] font-bold text-white">
                <UserCheck className="h-3 w-3" />
                Sent to You
              </span>
            )}
            {capsule.isPrivate && !capsule.isAddressedToMe && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                Private
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-forest-700">
              <Users className="h-3 w-3" />
              {capsule.unlockCount || 0}
            </span>
          </div>
          <h3 className="mt-2 text-lg font-extrabold text-forest-950">
            {capsule.title}
          </h3>
          <p className="text-xs text-forest-700">
            By <span className="font-semibold">{capsule.creatorName}</span>
            {capsule.locationLabel ? ` · ${capsule.locationLabel}` : ""}
            {capsule.isCreator && capsule.recipientEmail
              ? ` · For ${capsule.recipientEmail}`
              : ""}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 text-forest-600 hover:bg-forest-50"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Two-lock Status Indicators */}
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <div
          className={`rounded-xl border p-3 ${
            withinRange
              ? "border-forest-300 bg-forest-50 text-forest-900"
              : "border-amber-200 bg-amber-50/70 text-amber-900"
          }`}
        >
          <div className="flex items-center gap-1.5 text-xs font-bold">
            <MapPin className="h-3.5 w-3.5" />
            50m Proximity
          </div>
          <p className="mt-1 text-sm font-extrabold">
            {formatDistance(liveDistance)} away
          </p>
          <p className="text-[11px] opacity-80">
            {withinRange ? "Inside 50m zone" : "Move within 50m"}
          </p>
        </div>

        <div
          className={`rounded-xl border p-3 ${
            timeReady
              ? "border-forest-300 bg-forest-50 text-forest-900"
              : "border-amber-200 bg-amber-50/70 text-amber-900"
          }`}
        >
          <div className="flex items-center gap-1.5 text-xs font-bold">
            <Clock className="h-3.5 w-3.5" />
            Time Lock
          </div>
          <p className="mt-1 text-sm font-extrabold">
            {formatUnlockCountdown(capsule.unlockAt)}
          </p>
          <p className="text-[11px] opacity-80">
            {new Date(capsule.unlockAt).toLocaleDateString()}
          </p>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`mt-3.5 flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
            feedback.type === "success"
              ? "border-forest-300 bg-forest-50 text-forest-900"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-forest-600 mt-0.5" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Secret Content Area */}
      {isRevealed ? (
        <div className="mt-4 rounded-xl border border-forest-300 bg-forest-50/70 p-4">
          <div className="flex items-center gap-1.5 text-xs font-bold text-forest-700">
            <Unlock className="h-4 w-4" />
            Unlocked Secret
          </div>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-forest-950">
            {capsule.secretMessage}
          </p>
          {capsule.photoUrl && (
            <img
              src={capsule.photoUrl}
              alt={capsule.title}
              className="mt-3 max-h-52 w-full rounded-xl object-cover border border-forest-200"
            />
          )}
        </div>
      ) : (
        <div className="mt-4 rounded-xl border border-dashed border-forest-300 bg-forest-50/40 p-4 text-center">
          <Lock className="mx-auto h-6 w-6 text-forest-600" />
          <p className="mt-1.5 text-xs font-semibold text-forest-900">
            {capsule.isRestrictedToOther
              ? "Sealed for a specific recipient"
              : capsule.isCreator
                ? "Sealed until unlocked within 50m"
                : "Secret content is sealed"}
          </p>
          <p className="mt-0.5 text-[11px] text-forest-700">
            {capsule.isRestrictedToOther
              ? "Sign in with the recipient's email and stand within 50m to open."
              : "Move within 50m after the unlock time to reveal."}
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="mt-4 flex flex-wrap gap-2">
        {!capsule.hasUnlocked && !capsule.isRestrictedToOther && (
          <button
            type="button"
            disabled={unlocking}
            onClick={handleAttemptUnlock}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-forest-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-forest-700 disabled:opacity-60 transition"
          >
            <Sparkles className="h-4 w-4" />
            {unlocking ? "Checking 50m..." : "Unlock Capsule"}
          </button>
        )}

        {isSimulating && (
          <button
            type="button"
            onClick={() => teleportTo(lat, lng)}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-forest-300 bg-forest-100 px-3.5 py-2.5 text-xs font-bold text-forest-900 hover:bg-forest-200 transition"
          >
            <Navigation className="h-3.5 w-3.5" />
            Teleport Here
          </button>
        )}

        <button
          type="button"
          onClick={handleShareLink}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-forest-200 bg-forest-50 px-3.5 py-2.5 text-xs font-bold text-forest-800 hover:bg-forest-100 transition"
          title="Copy shareable link to send to your friend"
        >
          <Share2 className="h-3.5 w-3.5" />
          {copiedLink ? "Link Copied!" : "Share Link"}
        </button>
      </div>
    </div>
  );
}
