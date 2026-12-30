import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import {
  MapContainer,
  TileLayer,
  Marker,
  Circle,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { Plus, LocateFixed, Sparkles, Navigation, MapPin } from "lucide-react";
import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useLocationContext } from "../context/LocationContext";
import { useSocket } from "../context/SocketContext";
import {
  createCapsuleMarkerIcon,
  createDraftPinIcon,
  createUserMarkerIcon,
} from "../utils/mapIcons";
import { calculateDistanceMeters, formatDistance } from "../utils/geo";
import DropCapsuleModal from "../components/DropCapsuleModal";
import CapsuleDetailDrawer from "../components/CapsuleDetailDrawer";
import Toast from "../components/Toast";

function MapController({ centerTarget }) {
  const map = useMap();
  useEffect(() => {
    if (centerTarget) {
      map.flyTo([centerTarget.lat, centerTarget.lng], 16, { duration: 0.6 });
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
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, setAuthModalOpen } = useAuth();
  const { activePosition, realPosition, isSimulating, gpsStatus, teleportTo } =
    useLocationContext();
  const { socket, isConnected } = useSocket();

  const [capsules, setCapsules] = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [selectedCapsule, setSelectedCapsule] = useState(null);
  const [draftPin, setDraftPin] = useState(null);
  const [dropModalOpen, setDropModalOpen] = useState(false);
  const [clickMode, setClickMode] = useState("drop"); // drop | move-gps
  const [flyTarget, setFlyTarget] = useState(null);
  const [hasCenteredOnGps, setHasCenteredOnGps] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const lastFetchedCoordsRef = useRef(null);

  const fetchCapsules = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setInitialLoading(true);
      try {
        const res = await apiClient.get("/capsules/nearby", {
          params: {
            lat: activePosition.lat,
            lng: activePosition.lng,
            radius: 100000,
          },
        });
        setCapsules(res.data.capsules || []);
        lastFetchedCoordsRef.current = { ...activePosition };
      } catch {
        if (!silent) {
          setToastMessage("Waiting for server connection...");
        }
      } finally {
        setInitialLoading(false);
      }
    },
    [activePosition]
  );

  // Fetch once on mount / user login change, and only re-fetch if moved > 500m
  useEffect(() => {
    const prev = lastFetchedCoordsRef.current;
    const movedFar =
      !prev ||
      calculateDistanceMeters(
        prev.lat,
        prev.lng,
        activePosition.lat,
        activePosition.lng
      ) > 500;

    if (movedFar) {
      fetchCapsules({ silent: Boolean(prev) });
    }
  }, [activePosition, fetchCapsules]);

  useEffect(() => {
    fetchCapsules({ silent: true });
    // Re-sync capsule list whenever user signs in/out
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Real-time Socket.IO listeners: live map updates across tabs/users
  useEffect(() => {
    if (!socket) return;

    const handleCreated = (incoming) => {
      setCapsules((prev) => {
        if (prev.some((c) => c.id === incoming.id)) return prev;
        return [incoming, ...prev];
      });
    };

    const handleUpdated = (incoming) => {
      setCapsules((prev) =>
        prev.map((c) => (c.id === incoming.id ? { ...c, ...incoming } : c))
      );
      setSelectedCapsule((prev) =>
        prev?.id === incoming.id ? { ...prev, ...incoming } : prev
      );
    };

    const handleUnlocked = ({ id, unlockCount }) => {
      setCapsules((prev) =>
        prev.map((c) => (c.id === id ? { ...c, unlockCount } : c))
      );
      setSelectedCapsule((prev) =>
        prev?.id === id ? { ...prev, unlockCount } : prev
      );
    };

    const handleDeleted = ({ id }) => {
      setCapsules((prev) => prev.filter((c) => c.id !== id));
      setSelectedCapsule((prev) => (prev?.id === id ? null : prev));
    };

    socket.on("capsule:created", handleCreated);
    socket.on("capsule:updated", handleUpdated);
    socket.on("capsule:unlocked", handleUnlocked);
    socket.on("capsule:deleted", handleDeleted);

    return () => {
      socket.off("capsule:created", handleCreated);
      socket.off("capsule:updated", handleUpdated);
      socket.off("capsule:unlocked", handleUnlocked);
      socket.off("capsule:deleted", handleDeleted);
    };
  }, [socket]);

  // Clear stale error toast once real-time connection is online
  useEffect(() => {
    if (isConnected && toastMessage === "Waiting for server connection...") {
      setToastMessage("");
    }
  }, [isConnected, toastMessage]);

  // Open shared ?capsule=<id> link directly on the map
  useEffect(() => {
    const sharedId = searchParams.get("capsule");
    if (!sharedId) return;

    apiClient
      .get(`/capsules/${sharedId}`)
      .then((res) => {
        const cap = res.data.capsule;
        if (!cap) return;
        const [lng, lat] = cap.location.coordinates;
        setCapsules((prev) =>
          prev.some((c) => c.id === cap.id) ? prev : [cap, ...prev]
        );
        setSelectedCapsule(cap);
        setFlyTarget({ lat, lng, ts: Date.now() });
        setHasCenteredOnGps(true);
      })
      .catch(() => {
        setToastMessage("Shared capsule link was not found.");
      });
  }, [searchParams]);

  useEffect(() => {
    const incoming = routerLocation.state?.focusCapsule;
    if (incoming) {
      const [lng, lat] = incoming.location.coordinates;
      setSelectedCapsule(incoming);
      setFlyTarget({ lat, lng, ts: Date.now() });
      setHasCenteredOnGps(true);
    }
  }, [routerLocation.state]);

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

  function handleOpenDropModal(targetCoords) {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    if (!draftPin) {
      setDraftPin(
        targetCoords || { lat: activePosition.lat, lng: activePosition.lng }
      );
    }
    setDropModalOpen(true);
  }

  async function handleSeedDemo() {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    setSeeding(true);
    try {
      const res = await apiClient.post("/capsules/seed-demo", {
        lat: activePosition.lat,
        lng: activePosition.lng,
      });
      setToastMessage(res.data.message);
      await fetchCapsules({ silent: true });
    } catch (err) {
      setToastMessage(
        err.response?.data?.message || "Could not create demo capsules."
      );
    } finally {
      setSeeding(false);
    }
  }

  function handleCapsuleCreated(newCapsule) {
    setCapsules((prev) => {
      if (prev.some((c) => c.id === newCapsule.id)) return prev;
      return [newCapsule, ...prev];
    });
    setDraftPin(null);
    setSelectedCapsule(newCapsule);
    setSearchParams({ capsule: newCapsule.id }, { replace: true });
    const shareUrl = `${window.location.origin}/?capsule=${newCapsule.id}`;
    navigator.clipboard?.writeText(shareUrl);
    setToastMessage(
      newCapsule.recipientEmail
        ? `Dropped for ${newCapsule.recipientEmail}! Share link copied.`
        : "Capsule dropped & share link copied!"
    );
  }

  function handleCapsuleUnlocked(unlockedCapsule) {
    setCapsules((prev) =>
      prev.map((c) => (c.id === unlockedCapsule.id ? unlockedCapsule : c))
    );
    setSelectedCapsule(unlockedCapsule);
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-5">
      {/* Simple 1-line guide for first-time clarity */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-forest-200 bg-white px-4 py-3 shadow-sm">
        <p className="text-xs sm:text-sm font-medium text-forest-900">
          {!user ? (
            <>
              <span className="font-bold text-forest-700">Step 1:</span> Sign in
              &nbsp;→&nbsp;
              <span className="font-bold text-forest-700">Step 2:</span> Click
              anywhere on the map to drop a capsule &nbsp;→&nbsp;
              <span className="font-bold text-forest-700">Step 3:</span> Unlock
              within 50m!
            </>
          ) : (
            <>
              Click anywhere on the map to place a pin, or click any green pin
              to unlock within <span className="font-bold text-forest-700">50m</span>.
            </>
          )}
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setFlyTarget({
                lat: activePosition.lat,
                lng: activePosition.lng,
                ts: Date.now(),
              })
            }
            className="flex items-center gap-1 rounded-xl border border-forest-200 bg-forest-50 px-3 py-1.5 text-xs font-semibold text-forest-800 hover:bg-forest-100 transition"
          >
            <LocateFixed className="h-3.5 w-3.5" />
            My Spot
          </button>

          <button
            type="button"
            onClick={() => handleOpenDropModal()}
            className="flex items-center gap-1.5 rounded-xl bg-forest-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-forest-700 transition"
          >
            <Plus className="h-4 w-4" />
            Drop Capsule
          </button>
        </div>
      </div>

      <Toast message={toastMessage} onDismiss={() => setToastMessage("")} />

      {/* Clean Split Layout: Spacious Map + Calm Sidebar */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="relative h-[540px] w-full overflow-hidden rounded-2xl border border-forest-200 bg-white shadow-sm">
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

              {/* User position + 50m green unlock zone */}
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

              {draftPin && (
                <Marker
                  position={[draftPin.lat, draftPin.lng]}
                  icon={createDraftPinIcon()}
                />
              )}

              {capsules.map((capsule) => {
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

            {/* Only visible when Simulate Location is ON */}
            {isSimulating && (
              <div className="absolute right-3 top-3 z-[400] flex items-center gap-1 rounded-xl border border-forest-300 bg-white/95 p-1 shadow-md backdrop-blur-sm">
                <button
                  type="button"
                  onClick={() => setClickMode("drop")}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    clickMode === "drop"
                      ? "bg-forest-600 text-white"
                      : "text-forest-800 hover:bg-forest-50"
                  }`}
                >
                  Drop Pin
                </button>
                <button
                  type="button"
                  onClick={() => setClickMode("move-gps")}
                  className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    clickMode === "move-gps"
                      ? "bg-forest-600 text-white"
                      : "text-forest-800 hover:bg-forest-50"
                  }`}
                >
                  <Navigation className="h-3 w-3" />
                  Move My GPS
                </button>
              </div>
            )}

            {/* Floating prompt right where the user needs it when they click the map */}
            {draftPin && (
              <div className="absolute bottom-4 left-1/2 z-[400] flex -translate-x-1/2 items-center gap-2 rounded-2xl border border-forest-300 bg-white/95 px-4 py-2 shadow-lg backdrop-blur-sm">
                <span className="text-xs font-semibold text-forest-900">
                  Pin placed!
                </span>
                <button
                  type="button"
                  onClick={() => handleOpenDropModal(draftPin)}
                  className="rounded-xl bg-forest-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-forest-700"
                >
                  Drop Capsule Here
                </button>
                <button
                  type="button"
                  onClick={() => setDraftPin(null)}
                  className="text-xs font-semibold text-forest-700 hover:underline"
                >
                  Clear
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Calm Right Sidebar */}
        <div className="lg:col-span-4">
          {selectedCapsule ? (
            <CapsuleDetailDrawer
              capsule={selectedCapsule}
              onClose={() => {
                setSelectedCapsule(null);
                if (searchParams.has("capsule")) {
                  setSearchParams({}, { replace: true });
                }
              }}
              onUnlocked={handleCapsuleUnlocked}
            />
          ) : (
            <div className="flex h-full flex-col justify-between rounded-2xl border border-forest-200 bg-white p-5 shadow-sm">
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-forest-950">
                    Capsules on Map ({capsules.length})
                  </h2>
                  <button
                    type="button"
                    onClick={handleSeedDemo}
                    disabled={seeding}
                    className="flex items-center gap-1 rounded-lg bg-forest-50 px-2.5 py-1 text-[11px] font-bold text-forest-700 hover:bg-forest-100"
                  >
                    <Sparkles className="h-3 w-3" />
                    {seeding ? "Adding..." : "Demo Pins"}
                  </button>
                </div>

                <div className="mt-4 max-h-[420px] space-y-2.5 overflow-y-auto pr-1">
                  {initialLoading ? (
                    <p className="py-10 text-center text-xs text-forest-700">
                      Loading map capsules...
                    </p>
                  ) : capsules.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-forest-200 bg-forest-50/50 p-6 text-center">
                      <MapPin className="mx-auto h-6 w-6 text-forest-500" />
                      <p className="mt-2 text-xs font-semibold text-forest-900">
                        No capsules here yet
                      </p>
                      <p className="mt-1 text-[11px] text-forest-700">
                        Click anywhere on the map to drop your first Time
                        Capsule, or click Demo Pins above.
                      </p>
                    </div>
                  ) : (
                    capsules.map((cap) => {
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
                          className="w-full rounded-xl border border-forest-200/80 bg-forest-50/40 p-3.5 text-left transition hover:border-forest-400 hover:bg-forest-50"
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
                            <span>
                              By {cap.creatorName}
                              {cap.isAddressedToMe ? " · For You" : ""}
                            </span>
                            <span className="font-semibold">
                              {cap.hasUnlocked
                                ? "Unlocked"
                                : cap.isTimeReady
                                  ? "Ready to unlock"
                                  : "Time locked"}
                            </span>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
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
