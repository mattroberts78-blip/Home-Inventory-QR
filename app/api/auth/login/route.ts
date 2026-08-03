import { NextResponse } from "next/server";
import {
  createSessionToken,
  isValidPassword,
  safeReturnPath,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
} from "@/lib/auth/session";
import {
  clearLoginFailures,
  getLoginThrottle,
  recordFailedLogin,
} from "@/lib/auth/throttle";

export async function POST(request: Request) {
  const formData = await request.formData();
  const password = formData.get("password");
  const returnTo = safeReturnPath(formData.get("returnTo"));
  const throttle = await getLoginThrottle(request);

  if (throttle.blocked) {
    const response = redirectFailure(request, returnTo, "too-many-attempts");
    response.headers.set("Retry-After", String(throttle.retryAfterSeconds));
    return response;
  }

  if (typeof password !== "string" || !(await isValidPassword(password))) {
    await recordFailedLogin(throttle.key);
    return redirectFailure(request, returnTo, "incorrect-password");
  }

  await clearLoginFailures(throttle.key);
  const response = NextResponse.redirect(new URL(returnTo, request.url), 303);
  response.cookies.set(SESSION_COOKIE_NAME, await createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  return response;
}

function redirectFailure(request: Request, returnTo: string, error: string) {
  const failedUrl = new URL("/login", request.url);
  failedUrl.searchParams.set("error", error);
  failedUrl.searchParams.set("returnTo", returnTo);
  return NextResponse.redirect(failedUrl, 303);
}
