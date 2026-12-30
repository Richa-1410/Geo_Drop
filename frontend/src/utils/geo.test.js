import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateDistanceMeters,
  formatDistance,
  formatUnlockCountdown,
  formatCoords,
  buildExternalMapUrl,
} from "./geo.js";

test("calculateDistanceMeters returns 0 for identical coordinates", () => {
  assert.equal(calculateDistanceMeters(28.6139, 77.209, 28.6139, 77.209), 0);
});

test("calculateDistanceMeters accurately estimates ~25m separation", () => {
  const dist = calculateDistanceMeters(
    28.6139,
    77.209,
    28.61405,
    77.20918
  );
  assert.ok(dist > 15 && dist < 35, `Expected ~24m, got ${dist}m`);
});

test("formatDistance formats meters and kilometers cleanly", () => {
  assert.equal(formatDistance(42), "42 m");
  assert.equal(formatDistance(1500), "1.50 km");
  assert.equal(formatDistance(null), "Unknown");
});

test("formatUnlockCountdown shows Ready now for past timestamps", () => {
  const past = new Date(Date.now() - 5000).toISOString();
  assert.equal(formatUnlockCountdown(past), "Ready now");
});

test("formatUnlockCountdown formats hours and days for future timestamps", () => {
  const twoHoursAhead = new Date(Date.now() + 2 * 60 * 60 * 1000 + 60000).toISOString();
  assert.match(formatUnlockCountdown(twoHoursAhead), /^Unlocks in 2h/);

  const threeDaysAhead = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000 + 60000).toISOString();
  assert.match(formatUnlockCountdown(threeDaysAhead), /^Unlocks in 3d/);
});

test("formatCoords and buildExternalMapUrl format coordinates cleanly", () => {
  assert.equal(formatCoords(28.613912, 77.209012, 4), "28.6139, 77.2090");
  assert.equal(
    buildExternalMapUrl(28.6139, 77.209),
    "https://www.openstreetmap.org/?mlat=28.6139&mlon=77.209#map=18/28.6139/77.209"
  );
});
