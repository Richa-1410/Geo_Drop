import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateDistanceMeters,
  formatDistance,
  formatUnlockCountdown,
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
