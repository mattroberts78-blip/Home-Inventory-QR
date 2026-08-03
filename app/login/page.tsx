import { hasSharedSession, safeReturnPath } from "@/lib/auth/session";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

type LoginPageProps = {
  searchParams: Promise<{ error?: string; returnTo?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const parameters = await searchParams;
  const returnTo = safeReturnPath(parameters.returnTo ?? null);

  if (await hasSharedSession()) redirect(returnTo);

  const errorMessage =
    parameters.error === "incorrect-password"
      ? "That password did not match. Please try again."
      : parameters.error === "too-many-attempts"
        ? "Too many attempts. Wait 15 minutes, then try again."
        : null;

  return (
    <main className="login-shell">
      <section className="login-card" aria-labelledby="login-title">
        <div className="brand-mark" aria-hidden="true">H</div>
        <p className="eyebrow">Home Inventory</p>
        <h1 id="login-title">Welcome home</h1>
        <p className="login-intro">
          Enter your household password to find bins, boxes, and everything
          stored inside them.
        </p>

        <form action="/api/auth/login" method="post" className="login-form">
          <input type="hidden" name="returnTo" value={returnTo} />
          <label htmlFor="password">Household password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            autoFocus
            aria-describedby={errorMessage ? "password-error" : undefined}
          />
          {errorMessage ? (
            <p className="form-error" id="password-error" role="alert">
              {errorMessage}
            </p>
          ) : null}
          <button type="submit">Open inventory</button>
        </form>

        <p className="privacy-note">Protected for your household.</p>
      </section>
    </main>
  );
}
