import assert from "node:assert/strict";
import test from "node:test";

process.env.SHARED_PASSWORD_HASH =
  "pbkdf2$210000$3310ed83d092271680dfb644a914944b$2493ef5055111d0c0a89eb90bad4898720f4691d7252bb457ff7518d47c1791f";
process.env.SESSION_SECRET = "test-secret-that-is-long-enough-for-hmac";

const {
  createSessionToken,
  derivePasswordHash,
  isValidPassword,
  safeReturnPath,
  verifySessionToken,
} = await import("../lib/auth/crypto.ts");
const {
  calculateThrottle,
  LOGIN_WINDOW_MS,
  MAX_LOGIN_ATTEMPTS,
} = await import("../lib/auth/throttle-policy.ts");

test("derives and verifies the shared password", async () => {
  assert.equal(
    await derivePasswordHash(
      "inventory-demo",
      "3310ed83d092271680dfb644a914944b",
      210000,
    ),
    "2493ef5055111d0c0a89eb90bad4898720f4691d7252bb457ff7518d47c1791f",
  );
  assert.equal(await isValidPassword("inventory-demo"), true);
  assert.equal(await isValidPassword("wrong password"), false);
});

test("accepts a valid signed session and rejects tampering or expiry", async () => {
  const now = 1_800_000_000_000;
  const token = await createSessionToken(now);

  assert.equal(await verifySessionToken(token, now), true);
  assert.equal(await verifySessionToken(`${token}changed`, now), false);
  assert.equal(await verifySessionToken(token, now + 8 * 24 * 60 * 60 * 1_000), false);
});

test("allows only same-site return paths", () => {
  assert.equal(safeReturnPath("/bins/abc"), "/bins/abc");
  assert.equal(safeReturnPath("https://example.com"), "/");
  assert.equal(safeReturnPath("//example.com"), "/");
  assert.equal(safeReturnPath(null), "/");
});

test("blocks repeated login failures only inside the rolling window", () => {
  const now = 1_800_000_000_000;
  const activeWindow = {
    attempts: MAX_LOGIN_ATTEMPTS,
    window_started: now - 60_000,
  };

  assert.equal(calculateThrottle(null, now).blocked, false);
  assert.equal(
    calculateThrottle({ ...activeWindow, attempts: MAX_LOGIN_ATTEMPTS - 1 }, now).blocked,
    false,
  );
  assert.equal(calculateThrottle(activeWindow, now).blocked, true);
  assert.equal(
    calculateThrottle(activeWindow, now).retryAfterSeconds,
    (LOGIN_WINDOW_MS - 60_000) / 1_000,
  );
  assert.equal(
    calculateThrottle(
      { attempts: MAX_LOGIN_ATTEMPTS, window_started: now - LOGIN_WINDOW_MS },
      now,
    ).blocked,
    false,
  );
});
