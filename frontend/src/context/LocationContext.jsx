import { createContext, useContext, useEffect, useRef, useState } from "react";
import { calculateDistanceMeters } from "../utils/geo";

const LocationContext = createContext(null);

// Fallback campus-friendly coordinates if browser GPS permission is blocked
const DEFAULT_COORDS = { lat: 28.6139, lng: 77.209 };

export function LocationProvider({ children }) {
  const [realPosition, setRealPosition] = useState(DEFAULT_COORDS);
  const [gpsStatus, setGpsStatus] = useState("locating"); // locating | live | fallback
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulatedPosition, setSimulatedPosition] = useState(DEFAULT_COORDS);
  const lastCommittedRef = useRef(null);

  useEffect(() => {
    if (!("geolocation" in navigator)) {
      setGpsStatus("fallback");
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const nextCoords = {
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        };

        // Ignore tiny <15m GPS sensor jitter so map & API stay calm
        const prev = lastCommittedRef.current;
        if (
          prev &&
          calculateDistanceMeters(prev.lat, prev.lng, nextCoords.lat, nextCoords.lng) < 15
        ) {
          setGpsStatus("live");
          return;
        }

        lastCommittedRef.current = nextCoords;
        setRealPosition(nextCoords);
        setGpsStatus("live");
      },
      () => {
        setGpsStatus("fallback");
      },
      {
        enableHighAccuracy: true,
        maximumAge: 15000,
        timeout: 8000,
      }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  function toggleSimulation() {
    setIsSimulating((prev) => {
      const next = !prev;
      if (next) {
        setSimulatedPosition(realPosition);
      }
      return next;
    });
  }

  function teleportTo(lat, lng) {
    setIsSimulating(true);
    setSimulatedPosition({
      lat: Number(lat.toFixed(6)),
      lng: Number(lng.toFixed(6)),
    });
  }

  const activePosition = isSimulating ? simulatedPosition : realPosition;

  return (
    <LocationContext.Provider
      value={{
        activePosition,
        realPosition,
        simulatedPosition,
        gpsStatus,
        isSimulating,
        toggleSimulation,
        teleportTo,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocationContext() {
  const ctx = useContext(LocationContext);
  if (!ctx) {
    throw new Error("useLocationContext must be used inside LocationProvider");
  }
  return ctx;
}
