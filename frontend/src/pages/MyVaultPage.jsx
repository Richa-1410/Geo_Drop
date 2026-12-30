import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Archive,
  Lock,
  Unlock,
  MapPin,
  Trash2,
  Navigation,
  Clock,
  LogIn,
  Search,
  Pencil,
  Share2,
} from "lucide-react";
import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useLocationContext } from "../context/LocationContext";
import CategoryBadge from "../components/CategoryBadge";
import EditCapsuleModal from "../components/EditCapsuleModal";

export default function MyVaultPage() {
  const navigate = useNavigate();
  const { user, setAuthModalOpen } = useAuth();
  const { teleportTo } = useLocationContext();

  const [tab, setTab] = useState("created"); // created | unlocked
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // all | ready | locked
  const [editingCapsule, setEditingCapsule] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [createdCapsules, setCreatedCapsules] = useState([]);
  const [unlockedCapsules, setUnlockedCapsules] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    apiClient
      .get("/capsules/vault")
      .then((res) => {
        setCreatedCapsules(res.data.created || []);
        setUnlockedCapsules(res.data.unlocked || []);
      })
      .finally(() => setLoading(false));
  }, [user]);

  async function handleDelete(id) {
    if (!window.confirm("Delete this Time Capsule permanently?")) return;
    try {
      await apiClient.delete(`/capsules/${id}`);
      setCreatedCapsules((prev) => prev.filter((c) => c.id !== id));
      setUnlockedCapsules((prev) => prev.filter((c) => c.id !== id));
    } catch {
      // Keep UI safe on transient failure
    }
  }

  function handleCapsuleUpdated(updated) {
    setCreatedCapsules((prev) =>
      prev.map((c) => (c.id === updated.id ? updated : c))
    );
    setUnlockedCapsules((prev) =>
      prev.map((c) => (c.id === updated.id ? updated : c))
    );
  }

  function openOnMap(capsule, shouldTeleport = false) {
    if (shouldTeleport) {
      const [lng, lat] = capsule.location.coordinates;
      teleportTo(lat, lng);
    }
    navigate("/", { state: { focusCapsule: capsule } });
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-forest-200 bg-white p-10 shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-100 text-forest-700">
            <Archive className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-forest-950">
            Your GeoDrop Vault
          </h1>
          <p className="mt-2 text-sm text-forest-700">
            Sign in to view all Time Capsules you have dropped on the map and
            secrets you have unlocked within 50 meters.
          </p>
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-forest-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-forest-700 transition"
          >
            <LogIn className="h-4 w-4" />
            Sign In to Open Vault
          </button>
        </div>
      </main>
    );
  }

  const rawList = tab === "created" ? createdCapsules : unlockedCapsules;
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const activeList = rawList.filter((cap) => {
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "ready" && cap.isTimeReady) ||
      (statusFilter === "locked" && !cap.isTimeReady);
    if (!matchesStatus) return false;
    if (!normalizedQuery) return true;
    return (
      cap.title.toLowerCase().includes(normalizedQuery) ||
      (cap.locationLabel || "").toLowerCase().includes(normalizedQuery) ||
      (cap.category || "").toLowerCase().includes(normalizedQuery)
    );
  });

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      {/* Header + Stats */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-forest-950">My Vault</h1>
          <p className="text-sm text-forest-700">
            Manage your dropped Time Capsules and revisit unlocked memories.
          </p>
        </div>

        <div className="flex gap-3">
          <div className="rounded-2xl border border-forest-200 bg-white px-4 py-2.5 text-center shadow-sm">
            <p className="text-xs font-semibold text-forest-700">Dropped</p>
            <p className="text-xl font-extrabold text-forest-950">
              {createdCapsules.length}
            </p>
          </div>
          <div className="rounded-2xl border border-forest-200 bg-white px-4 py-2.5 text-center shadow-sm">
            <p className="text-xs font-semibold text-forest-700">Unlocked</p>
            <p className="text-xl font-extrabold text-forest-600">
              {unlockedCapsules.length}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs + Search */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-forest-200 bg-white p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setTab("created")}
            className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
              tab === "created"
                ? "bg-forest-600 text-white"
                : "text-forest-800 hover:bg-forest-50"
            }`}
          >
            Dropped by Me ({createdCapsules.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("unlocked")}
            className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
              tab === "unlocked"
                ? "bg-forest-600 text-white"
                : "text-forest-800 hover:bg-forest-50"
            }`}
          >
            Unlocked by Me ({unlockedCapsules.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-forest-200 bg-white p-1">
            {["all", "ready", "locked"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold capitalize transition ${
                  statusFilter === st
                    ? "bg-forest-600 text-white"
                    : "text-forest-800 hover:bg-forest-50"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-forest-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, spot, or type..."
              className="w-full rounded-xl border border-forest-200 bg-white py-2 pl-9 pr-3 text-xs text-forest-950 outline-none focus:border-forest-500"
            />
          </div>
        </div>
      </div>

      {/* Vault Cards Grid */}
      {loading ? (
        <div className="py-16 text-center text-sm font-medium text-forest-700">
          Loading your vault...
        </div>
      ) : activeList.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-forest-300 bg-white p-10 text-center">
          <Archive className="mx-auto h-8 w-8 text-forest-500" />
          <h2 className="mt-3 text-base font-bold text-forest-950">
            {tab === "created"
              ? "You haven't dropped any capsules yet"
              : "You haven't unlocked any capsules yet"}
          </h2>
          <p className="mt-1 text-xs text-forest-700">
            Head to Explore Map to drop a Time Capsule or use Simulate Location
            to test unlocking one within 50m.
          </p>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="mt-4 rounded-xl bg-forest-600 px-4 py-2 text-xs font-bold text-white hover:bg-forest-700"
          >
            Go to Explore Map
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {activeList.map((capsule) => {
            const [lng, lat] = capsule.location.coordinates;
            return (
              <article
                key={capsule.id}
                className="flex flex-col justify-between rounded-2xl border border-forest-200 bg-white p-5 shadow-sm transition hover:border-forest-300"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <CategoryBadge category={capsule.category} />
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                        capsule.isTimeReady ? "text-forest-600" : "text-amber-600"
                      }`}
                    >
                      {capsule.isTimeReady ? (
                        <Unlock className="h-3.5 w-3.5" />
                      ) : (
                        <Lock className="h-3.5 w-3.5" />
                      )}
                      {capsule.isTimeReady ? "Time Ready" : "Time Locked"}
                    </span>
                  </div>

                  <h3 className="mt-2.5 text-base font-extrabold text-forest-950">
                    {capsule.title}
                  </h3>

                  <p className="mt-1 flex items-center gap-1 text-[11px] font-mono text-forest-700">
                    <MapPin className="h-3 w-3 shrink-0" />
                    {lat.toFixed(4)}, {lng.toFixed(4)}
                  </p>

                  <p className="mt-1 flex items-center gap-1 text-[11px] text-forest-700">
                    <Clock className="h-3 w-3 shrink-0" />
                    Unlock: {new Date(capsule.unlockAt).toLocaleString()}
                  </p>

                  {capsule.recipientEmail && (
                    <p className="mt-1 text-[11px] font-semibold text-forest-800">
                      For: {capsule.recipientEmail}
                    </p>
                  )}

                  {capsule.secretMessage && (
                    <div className="mt-3 rounded-xl border border-forest-100 bg-forest-50/70 p-3">
                      <p className="text-xs leading-relaxed text-forest-900 line-clamp-3">
                        {capsule.secretMessage}
                      </p>
                      {capsule.photoUrl && (
                        <img
                          src={capsule.photoUrl}
                          alt={capsule.title}
                          className="mt-2 h-28 w-full rounded-lg object-cover"
                        />
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-forest-100 pt-3">
                  <button
                    type="button"
                    onClick={() => openOnMap(capsule, false)}
                    className="flex-1 rounded-xl border border-forest-200 bg-forest-50 px-3 py-1.5 text-xs font-bold text-forest-800 hover:bg-forest-100"
                  >
                    Show on Map
                  </button>

                  <button
                    type="button"
                    onClick={() => openOnMap(capsule, true)}
                    title="Teleport simulated GPS to this capsule for Viva Demo"
                    className="flex items-center gap-1 rounded-xl bg-forest-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-forest-700"
                  >
                    <Navigation className="h-3 w-3" />
                    Teleport
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const shareUrl = `${window.location.origin}/?capsule=${capsule.id}`;
                      navigator.clipboard?.writeText(shareUrl);
                      setCopiedId(capsule.id);
                      setTimeout(() => setCopiedId(null), 1800);
                    }}
                    title="Copy shareable link for a friend"
                    className="rounded-xl border border-forest-200 p-1.5 text-forest-700 hover:bg-forest-50"
                  >
                    {copiedId === capsule.id ? (
                      <span className="px-1 text-[10px] font-bold">Copied</span>
                    ) : (
                      <Share2 className="h-3.5 w-3.5" />
                    )}
                  </button>

                  {tab === "created" && (
                    <>
                      <button
                        type="button"
                        onClick={() => setEditingCapsule(capsule)}
                        title="Edit capsule"
                        className="rounded-xl border border-forest-200 p-1.5 text-forest-700 hover:bg-forest-50"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(capsule.id)}
                        title="Delete capsule"
                        className="rounded-xl border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <EditCapsuleModal
        capsule={editingCapsule}
        onClose={() => setEditingCapsule(null)}
        onUpdated={handleCapsuleUpdated}
      />
    </main>
  );
}
