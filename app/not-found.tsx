import Link from "next/link";

export default function NotFound() {
  return (
    <main className="system-page">
      <p className="eyebrow">Not found</p>
      <h1>That inventory record isn’t here.</h1>
      <p>It may have been deleted, or the link may be incomplete.</p>
      <Link href="/">Return to storage locations</Link>
    </main>
  );
}
