import test from "node:test";
import assert from "node:assert/strict";
import { signUserToken, requireAuth } from "../src/middleware/auth.js";

test("signUserToken returns a 3-part JWT string", () => {
  const token = signUserToken("507f1f77bcf86cd799439011");
  assert.equal(typeof token, "string");
  assert.equal(token.split(".").length, 3);
});

test("requireAuth returns 401 when Authorization header is missing", async () => {
  const req = { headers: {} };
  let statusCode = null;
  let body = null;
  const res = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(payload) {
      body = payload;
      return this;
    },
  };

  await requireAuth(req, res, () => {});
  assert.equal(statusCode, 401);
  assert.ok(body.message.includes("sign in"));
});
