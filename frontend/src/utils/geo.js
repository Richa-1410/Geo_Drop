/**
 * Calculates distance in meters between two [lat, lng] points using the Haversine formula.
 * Used for instant UI distance display (final unlock verification always runs on MongoDB 2dsphere).
 */
export function calculateDistanceMeters(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371000; // Earth radius in meters

  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function formatDistance(meters) {
  if (meters === null || meters === undefined) return "Unknown";
  if (meters < 1000) return `${meters} m`;
  return `${(meters / 1000).toFixed(2)} km`;
}

export function formatUnlockCountdown(unlockAt) {
  const diffMs = new Date(unlockAt).getTime() - Date.now();
  if (diffMs <= 0) return "Ready now";

  const minutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `Unlocks in ${days}d ${hours % 24}h`;
  if (hours > 0) return `Unlocks in ${hours}h ${minutes % 60}m`;
  return `Unlocks in ${Math.max(1, minutes)}m`;
}

export function formatCoords(lat, lng, precision = 5) {
  return `${Number(lat).toFixed(precision)}, ${Number(lng).toFixed(precision)}`;
}

export function buildExternalMapUrl(lat, lng) {
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=18/${lat}/${lng}`;
}
