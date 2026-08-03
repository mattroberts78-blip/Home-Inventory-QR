export const MAX_LOGIN_ATTEMPTS = 5;
export const LOGIN_WINDOW_MS = 15 * 60 * 1_000;

export type AttemptRow = { attempts: number; window_started: number };

export function calculateThrottle(row: AttemptRow | null, now = Date.now()) {
  if (!row || now - row.window_started >= LOGIN_WINDOW_MS) {
    return { blocked: false, retryAfterSeconds: 0 };
  }

  if (row.attempts < MAX_LOGIN_ATTEMPTS) {
    return { blocked: false, retryAfterSeconds: 0 };
  }

  return {
    blocked: true,
    retryAfterSeconds: Math.max(
      1,
      Math.ceil((LOGIN_WINDOW_MS - (now - row.window_started)) / 1_000),
    ),
  };
}
