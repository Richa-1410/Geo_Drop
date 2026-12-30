import test from "node:test";
import assert from "node:assert/strict";
import { validateCapsuleInput } from "../src/utils/validators.js";

test("validateCapsuleInput accepts valid capsule payload", () => {
  const result = validateCapsuleInput({
    title: "Library Secret",
    secretMessage: "Meet here next semester!",
    photoUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb",
    unlockAt: new Date().toISOString(),
  });
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, []);
});

test("validateCapsuleInput rejects short title and invalid URL", () => {
  const result = validateCapsuleInput({
    title: "A",
    secretMessage: "Hello",
    photoUrl: "ftp://invalid.local/pic.png",
    unlockAt: "not-a-date",
  });
  assert.equal(result.valid, false);
  assert.equal(result.errors.length, 3);
});
