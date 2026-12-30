export const UNLOCK_RADIUS_METERS = 50;

/**
 * Validates latitude and longitude values and returns numbers, or null if invalid.
 */
export function parseCoordinates(rawLat, rawLng) {
  if (rawLat === "" || rawLng === "" || rawLat === null || rawLng === null) {
    return null;
  }

  const lat = Number(rawLat);
  const lng = Number(rawLng);
  const valid =
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180;

  return valid ? { lat, lng } : null;
}

/**
 * Serializes a Capsule MongoDB document safely for API responses.
 * Never exposes secretMessage or photoUrl on the map before unlock.
 */
export function serializeCapsuleForMap(
  capsule,
  currentUser,
  { includeCreatorSecret = false } = {}
) {
  const userId = currentUser?._id?.toString();
  const userEmail = currentUser?.email?.toLowerCase();
  const isCreator = Boolean(userId && capsule.creator?.toString() === userId);
  const hasUnlocked = Boolean(
    userId &&
      Array.isArray(capsule.unlockedBy) &&
      capsule.unlockedBy.some((entry) => entry.user?.toString() === userId)
  );
  const isTimeReady = new Date() >= new Date(capsule.unlockAt);
  const isPrivate = Boolean(capsule.recipientEmail);
  const isAddressedToMe = Boolean(
    userEmail &&
      capsule.recipientEmail &&
      capsule.recipientEmail.toLowerCase() === userEmail
  );
  const isRestrictedToOther = Boolean(
    isPrivate && !isAddressedToMe && !isCreator
  );

  const canViewSecret = hasUnlocked || (includeCreatorSecret && isCreator);

  return {
    id: capsule._id,
    title: capsule.title,
    category: capsule.category || "memory",
    location: capsule.location,
    locationLabel: capsule.locationLabel || "",
    unlockAt: capsule.unlockAt,
    creatorName: capsule.creatorName,
    recipientEmail: isRestrictedToOther ? "" : capsule.recipientEmail || "",
    createdAt: capsule.createdAt,
    distanceMeters:
      typeof capsule.distanceMeters === "number"
        ? Math.round(capsule.distanceMeters)
        : null,
    isCreator,
    hasUnlocked,
    isTimeReady,
    isPrivate,
    isAddressedToMe,
    isRestrictedToOther,
    unlockCount: Array.isArray(capsule.unlockedBy)
      ? capsule.unlockedBy.length
      : 0,
    secretMessage: canViewSecret ? capsule.secretMessage : null,
    photoUrl: canViewSecret ? capsule.photoUrl : null,
  };
}
