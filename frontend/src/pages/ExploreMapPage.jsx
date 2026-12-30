import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  MapContainer,
  TileLayer,
  Marker,
  Circle,
  useMap,
  useMapEvents,
} from "react-leaflet";
import {
  Plus,
  LocateFixed,
  Sparkles,
  Navigation,
  MapPin,
  RefreshCw,
} from "lucide-react";
import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useLocationContext } from "../context/LocationContext";
import {
  createCapsuleMarkerIcon,
  createDraftPinIcon,
  createUserMarkerIcon,
} from "../utils/mapIcons";
import { calculateDistanceMeters, formatDistance } from "../utils/geo";
import DropCapsuleModal from "../components/DropCapsuleModal";
import CapsuleDetailDrawer from "../components/CapsuleDetailDrawer";

function MapController({ centerTarget }) {
  const map = useMap();
  useEffect(() => {
    if (centerTarget) {
      map.flyTo([centerTarget.lat, centerTarget.lng], 17, { duration: 0.7 });
    }
  }, [centerTarget, map]);
  return null;
}

function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click(e) {
      onMapClick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

export default function ExploreMapPage() {
  const routerLocation = useLocation();
  const { user, setAuthModalOpen } = useAuth();
  const { activePosition, realPosition, isSimulating, gpsStatus, teleportTo } =
    useLocationContext();

  const [capsules, setCapsules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCapsule, setSelectedCapsule] = useState(null);
  const [draftPin, setDraftPin] = useState(null);
  const [dropModalOpen, setDropModalOpen] = useState(false);
  const [clickMode, setClickMode] = useState("drop"); // drop | move-gps
  const [flyTarget, setFlyTarget] = useState(null);
  const [hasCenteredOnGps, setHasCenteredOnGps] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [seeding, setSeeding] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const filteredCapsules = useMemo(() => {
    if (categoryFilter === "all") return capsules;
    return capsules.filter((cap) => cap.category === categoryFilter);
  }, [capsules, categoryFilter]);

  const fetchNearbyCapsules = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get("/capsules/nearby", {
        params: {
          lat: activePosition.lat,
          lng: activePosition.lng,
          radius: 100000, // 100 km discovery radius
        },
      });
      setCapsules(res.data.capsules || []);
    } catch {
      setStatusMessage("Could not connect to backend API. Check if server is running.");
    } finally {
      setLoading(false);
    }
  }, [activePosition.lat, activePosition.lng]);

  useEffect(() => {
    fetchNearbyCapsules();
  }, [fetchNearbyCapsules]);

  // If navigated from My Vault with a capsule to focus
  useEffect(() => {
    const incoming = routerLocation.state?.focusCapsule;
    if (incoming) {
      const [lng, lat] = incoming.location.coordinates;
      setSelectedCapsule(incoming);
      setFlyTarget({ lat, lng, ts: Date.now() });
      setHasCenteredOnGps(true);
    }
  }, [routerLocation.state]);

  // Auto-center once when real browser GPS resolves for the first time
  useEffect(() => {
    if (gpsStatus === "live" && !hasCenteredOnGps && !isSimulating) {
      setFlyTarget({
        lat: realPosition.lat,
        lng: realPosition.lng,
        ts: Date.now(),
      });
      setHasCenteredOnGps(true);
    }
  }, [gpsStatus, hasCenteredOnGps, isSimulating, realPosition]);

  // Automatically switch back to drop mode when simulation turns off
  useEffect(() => {
    if (!isSimulating && clickMode === "move-gps") {
      setClickMode("drop");
    }
  }, [isSimulating, clickMode]);

  const userIcon = useMemo(
    () => createUserMarkerIcon(isSimulating),
    [isSimulating]
  );

  function handleMapClick(coords) {
    if (isSimulating && clickMode === "move-gps") {
      teleportTo(coords.lat, coords.lng);
      return;
    }
    setDraftPin(coords);
    setSelectedCapsule(null);
  }

  function handleOpenDropModal() {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    if (!draftPin) {
      setDraftPin({
        lat: activePosition.lat,
        lng: activePosition.lng,
      });
    }
    setDropModalOpen(true);
  }

  async function handleSeedDemo() {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    setSeeding(true);
    setStatusMessage("");
    try {
      const res = await apiClient.post("/capsules/seed-demo", {
        lat: activePosition.lat,
        lng: activePosition.lng,
      });
      setStatusMessage(res.data.message);
      await fetchNearbyCapsules();
    } catch (err) {
      setStatusMessage(err.response?.data?.message || "Failed to create demo capsules.");
    } finally {
      setSeeding(false);
    }
  }

  function handleCapsuleCreated(newCapsule) {
    setCapsules((prev) => [newCapsule, ...prev]);
    setDraftPin(null);
    setSelectedCapsule(newCapsule);
    setStatusMessage("Time Capsule dropped on the map!");
  }

  function handleCapsuleUnlocked(unlockedCapsule) {
    setCapsules((prev) =>
      prev.map((c) => (c.id === unlockedCapsule.id ? unlockedCapsule : c))
    );
    setSelectedCapsule(unlockedCapsule);
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-5">
      {/* Top Action & Simulation Toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-forest-200 bg-white p-3.5 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
              isSimulating
                ? "bg-forest-600 text-white"
                : gpsStatus === "live"
                  ? "bg-forest-100 text-forest-800"
                  : "bg-amber-100 text-amber-800"
            }`}
          >
            <LocateFixed className="h-3.5 w-3.5" />
            {isSimulating
              ? "Viva Demo Mode Active"
              : gpsStatus === "live"
                ? "Live Browser GPS"
                : "Default Map Center (Enable GPS or Simulate)"}
          </span>

          {isSimulating && (
            <div className="flex items-center gap-1 rounded-xl bg-forest-50 p-1 border border-forest-200">
              <button
                type="button"
                onClick={() => setClickMode("drop")}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  clickMode === "drop"
                    ? "bg-forest-600 text-white"
                    : "text-forest-800 hover:bg-forest-100"
                }`}
              >
                Click Map: Drop Pin
              </button>
              <button
                type="button"
                onClick={() => setClickMode("move-gps")}
                className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  clickMode === "move-gps"
                    ? "bg-forest-600 text-white"
                    : "text-forest-800 hover:bg-forest-100"
                }`}
              >
                <Navigation className="h-3 w-3" />
                Click Map: Move My GPS
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setFlyTarget({
                lat: activePosition.lat,
                lng: activePosition.lng,
                ts: Date.now(),
              })
            }
            className="flex items-center gap-1.5 rounded-xl border border-forest-200 bg-forest-50 px-3 py-1.5 text-xs font-semibold text-forest-800 hover:bg-forest-100 transition"
          >
            <LocateFixed className="h-3.5 w-3.5" />
            Center on Me
          </button>

          <button
            type="button"
            onClick={handleSeedDemo}
            disabled={seeding}
            className="flex items-center gap-1.5 rounded-xl border border-forest-300 bg-white px-3 py-1.5 text-xs font-semibold text-forest-800 hover:bg-forest-50 transition"
          >
            <Sparkles className="h-3.5 w-3.5 text-forest-600" />
            {seeding ? "Seeding..." : "Seed Demo Capsules"}
          </button>

          <button
            type="button"
            onClick={handleOpenDropModal}
            className="flex items-center gap-1.5 rounded-xl bg-forest-600 px-4 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-forest-700 transition"
          >
            <Plus className="h-4 w-4" />
            {draftPin ? "Drop at Selected Pin" : "Drop Time Capsule"}
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="mb-4 flex items-center justify-between rounded-xl border border-forest-200 bg-forest-100/70 px-4 py-2.5 text-xs font-semibold text-forest-900">
          <span>{statusMessage}</span>
          <button
            type="button"
            onClick={() => setStatusMessage("")}
            className="text-forest-700 underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Split Grid: Leaflet Map + Sidebar */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Map Column */}
        <div className="lg:col-span-8">
          <div className="relative h-[520px] w-full overflow-hidden rounded-2xl border border-forest-200 bg-white shadow-sm">
            <MapContainer
              center={[activePosition.lat, activePosition.lng]}
              zoom={16}
              className="h-full w-full"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <MapController centerTarget={flyTarget} />
              <MapClickHandler onMapClick={handleMapClick} />

              {/* User position marker + 50m green unlock zone */}
              <Marker
                position={[activePosition.lat, activePosition.lng]}
                icon={userIcon}
              />
              <Circle
                center={[activePosition.lat, activePosition.lng]}
                radius={50}
                pathOptions={{
                  color: "#16a34a",
                  fillColor: "#34a864",
                  fillOpacity: 0.16,
                  weight: 2,
                  dashArray: "5 5",
                }}
              />

              {/* Draft pin when user clicks map to drop a capsule */}
              {draftPin && (
                <Marker
                  position={[draftPin.lat, draftPin.lng]}
                  icon={createDraftPinIcon()}
                />
              )}

              {/* Nearby Time Capsules */}
              {filteredCapsules.map((capsule) => {
                const [lng, lat] = capsule.location.coordinates;
                const isSelected = selectedCapsule?.id === capsule.id;
                const icon = createCapsuleMarkerIcon({
                  hasUnlocked: capsule.hasUnlocked,
                  isReadyNow: capsule.isTimeReady,
                  isSelected,
                });

                return (
                  <Marker
                    key={capsule.id}
                    position={[lat, lng]}
                    icon={icon}
                    eventHandlers={{
                      click: () => {
                        setSelectedCapsule(capsule);
                        setDraftPin(null);
                      },
                    }}
                  />
                );
              })}
            </MapContainer>

            {/* Bottom Map Hint Pill */}
            <div className="pointer-events-none absolute bottom-3 left-3 z-[400] rounded-xl bg-forest-950/85 px-3 py-1.5 text-[11px] font-medium text-forest-50 backdrop-blur-sm">
              {isSimulating && clickMode === "move-gps"
                ? "Click anywhere on the map to move your simulated GPS marker"
                : "Click anywhere on the map to place a Drop Pin · Green dashed circle = 50m unlock zone"}
            </div>
          </div>
        </div>

        {/* Right Sidebar: Selected Capsule or Nearby List */}
        <div className="space-y-4 lg:col-span-4">
          {selectedCapsule ? (
            <CapsuleDetailDrawer
              capsule={selectedCapsule}
              onClose={() => setSelectedCapsule(null)}
              onUnlocked={handleCapsuleUnlocked}
            />
          ) : (
            <div className="rounded-2xl border border-forest-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-forest-950">
                  Nearby Capsules ({filteredCapsules.length})
                </h2>
                <button
                  type="button"
                  onClick={fetchNearbyCapsules}
                  className="rounded-lg p-1.5 text-forest-700 hover:bg-forest-50"
                  title="Refresh nearby capsules"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
                  />
                </button>
              </div>
              <p className="mt-1 text-xs text-forest-700">
                Select any pin on the map or below to check distance and unlock.
              </p>

              {/* Category Filter Pills */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {["all", "memory", "secret", "wish", "note"].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold capitalize transition ${
                      categoryFilter === cat
                        ? "bg-forest-600 text-white"
                        : "bg-forest-50 text-forest-800 hover:bg-forest-100"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="mt-3 max-h-[360px] space-y-2.5 overflow-y-auto pr-1">
                {loading ? (
                  <p className="py-8 text-center text-xs font-medium text-forest-700">
                    Scanning nearby coordinates...
                  </p>
                ) : filteredCapsules.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-forest-200 bg-forest-50/50 p-5 text-center">
                    <MapPin className="mx-auto h-6 w-6 text-forest-500" />
                    <p className="mt-2 text-xs font-semibold text-forest-900">
                      No matching capsules nearby
                    </p>
                    <p className="mt-1 text-[11px] text-forest-700">
                      Click anywhere on the map to drop one, or click "Seed Demo
                      Capsules".
                    </p>
                  </div>
                ) : (
                  filteredCapsules.map((cap) => {
                    const [lng, lat] = cap.location.coordinates;
                    const dist = calculateDistanceMeters(
                      activePosition.lat,
                      activePosition.lng,
                      lat,
                      lng
                    );

                    return (
                      <button
                        key={cap.id}
                        type="button"
                        onClick={() => {
                          setSelectedCapsule(cap);
                          setFlyTarget({ lat, lng, ts: Date.now() });
                        }}
                        className="w-full rounded-xl border border-forest-200/80 bg-forest-50/40 p-3 text-left transition hover:border-forest-400 hover:bg-forest-50"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-bold text-sm text-forest-950 line-clamp-1">
                            {cap.title}
                          </span>
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              dist <= 50
                                ? "bg-forest-600 text-white"
                                : "bg-forest-100 text-forest-800"
                            }`}
                          >
                            {formatDistance(dist)}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center justify-between text-[11px] text-forest-700">
                          <span>By {cap.creatorName}</span>
                          <span>
                            {cap.hasUnlocked
                              ? "Unlocked"
                              : cap.isTimeReady
                                ? "Time Ready"
                                : "Time Locked"}
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {dropModalOpen && (
        <DropCapsuleModal
          coords={draftPin}
          onClose={() => setDropModalOpen(false)}
          onCreated={handleCapsuleCreated}
        />
      )}
    </main>
  );
}
