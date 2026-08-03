"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="system-page">
      <p className="eyebrow">Something went wrong</p>
      <h1>We couldn’t load the inventory.</h1>
      <p>Your data has not been changed. Try the request again.</p>
      <button type="button" onClick={reset}>Try again</button>
      <Link href="/">Return home</Link>
    </main>
  );
}
