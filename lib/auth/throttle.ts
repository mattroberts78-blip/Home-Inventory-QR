import { getD1 } from "@/db";
import { ensureInventoryDatabase } from "@/db/initialize";
import {
  calculateThrottle,
  LOGIN_WINDOW_MS,
  type AttemptRow,
} from "@/lib/auth/throttle-policy";

export async function getLoginThrottle(request: Request, now = Date.now()) {
  await ensureInventoryDatabase();
  const key = await clientKey(request);
  const row = await getD1()
    .prepare("SELECT attempts, window_started FROM login_attempts WHERE client_key = ?")
    .bind(key)
    .first<AttemptRow>();
  return { key, ...calculateThrottle(row, now) };
}

export async function recordFailedLogin(key: string, now = Date.now()) {
  await getD1()
    .prepare(
      `INSERT INTO login_attempts (client_key, attempts, window_started)
       VALUES (?, 1, ?)
       ON CONFLICT(client_key) DO UPDATE SET
         attempts = CASE
           WHEN ? - window_started >= ? THEN 1
           ELSE attempts + 1
         END,
         window_started = CASE
           WHEN ? - window_started >= ? THEN ?
           ELSE window_started
         END`,
    )
    .bind(key, now, now, LOGIN_WINDOW_MS, now, LOGIN_WINDOW_MS, now)
    .run();
}

export async function clearLoginFailures(key: string) {
  await getD1().prepare("DELETE FROM login_attempts WHERE client_key = ?").bind(key).run();
}

async function clientKey(request: Request) {
  const address =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "local-development";
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(address));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
