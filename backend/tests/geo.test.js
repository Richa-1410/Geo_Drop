import test from "node:test";
import assert from "node:assert/strict";
import {
  UNLOCK_RADIUS_METERS,
  parseCoordinates,
  serializeCapsuleForMap,
} from "../src/utils/geo.js";

test("UNLOCK_RADIUS_METERS is strictly 50 meters", () => {
  assert.equal(UNLOCK_RADIUS_METERS, 50);
});

test("parseCoordinates accepts valid latitude and longitude", () => {
  assert.deepEqual(parseCoordinates("28.6139", "77.2090"), {
    lat: 28.6139,
    lng: 77.209,
  });
  assert.deepEqual(parseCoordinates(-90, 180), { lat: -90, lng: 180 });
});

test("parseCoordinates rejects out-of-range or empty inputs", () => {
  assert.equal(parseCoordinates(91, 77), null);
  assert.equal(parseCoordinates(28, -181), null);
  assert.equal(parseCoordinates("", "77"), null);
  assert.equal(parseCoordinates("abc", "77"), null);
});

test("serializeCapsuleForMap hides secretMessage before unlock", () => {
  const sampleCapsule = {
    _id: "cap1",
    title: "Library Note",
    secretMessage: "Top secret message",
    photoUrl: "https://example.com/photo.jpg",
    location: { type: "Point", coordinates: [77.209, 28.6139] },
    unlockAt: new Date(Date.now() - 10000).toISOString(),
    creator: "user1",
    creatorName: "Richa",
    unlockedBy: [],
  };

  // Even creator should not see secret on map discovery before unlocking
  const mapView = serializeCapsuleForMap(sampleCapsule, {
    _id: "user1",
    email: "richa@example.com",
  });
  assert.equal(mapView.secretMessage, null);
  assert.equal(mapView.photoUrl, null);
  assert.equal(mapView.hasUnlocked, false);

  // Vault view includes creator's own secret
  const vaultView = serializeCapsuleForMap(
    sampleCapsule,
    { _id: "user1", email: "richa@example.com" },
    { includeCreatorSecret: true }
  );
  assert.equal(vaultView.secretMessage, "Top secret message");
});

test("serializeCapsuleForMap reveals secret after user unlocks", () => {
  const sampleCapsule = {
    _id: "cap2",
    title: "Unlocked Note",
    secretMessage: "You made it within 50m!",
    photoUrl: "",
    location: { type: "Point", coordinates: [77.209, 28.6139] },
    unlockAt: new Date(Date.now() - 10000).toISOString(),
    creator: "user1",
    creatorName: "Richa",
    unlockedBy: [{ user: "user2", unlockedAt: new Date() }],
  };

  const receiverView = serializeCapsuleForMap(sampleCapsule, {
    _id: "user2",
    email: "friend@example.com",
  });
  assert.equal(receiverView.hasUnlocked, true);
  assert.equal(receiverView.secretMessage, "You made it within 50m!");
});

test("serializeCapsuleForMap flags recipient-restricted capsules accurately", () => {
  const targetedCapsule = {
    _id: "cap3",
    title: "Private Note",
    secretMessage: "Only for Alex",
    photoUrl: "",
    location: { type: "Point", coordinates: [77.209, 28.6139] },
    unlockAt: new Date(Date.now() - 10000).toISOString(),
    creator: "user1",
    creatorName: "Richa",
    recipientEmail: "alex@example.com",
    unlockedBy: [],
  };

  const strangerView = serializeCapsuleForMap(targetedCapsule, {
    _id: "user99",
    email: "other@example.com",
  });
  assert.equal(strangerView.isRestrictedToOther, true);
  assert.equal(strangerView.isPrivate, true);
  assert.equal(strangerView.recipientEmail, "");

  const recipientView = serializeCapsuleForMap(targetedCapsule, {
    _id: "user2",
    email: "ALEX@example.com",
  });
  assert.equal(recipientView.isRestrictedToOther, false);
  assert.equal(recipientView.isAddressedToMe, true);
});
