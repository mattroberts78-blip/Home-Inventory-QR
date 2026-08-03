import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifySessionToken } from "./crypto";

export {
  createSessionToken,
  isValidPassword,
  safeReturnPath,
  SESSION_MAX_AGE_SECONDS,
} from "./crypto";

export const SESSION_COOKIE_NAME = "home_inventory_session";

export async function hasSharedSession() {
  const cookieStore = await cookies();
  return verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
}

export async function requireSharedSession(returnTo = "/") {
  if (!(await hasSharedSession())) {
    redirect(`/login?returnTo=${encodeURIComponent(returnTo)}`);
  }
}
