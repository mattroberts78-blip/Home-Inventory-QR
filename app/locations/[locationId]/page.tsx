import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSharedSession } from "@/lib/auth/session";
import { formatBinNumber } from "@/lib/bins/validation";
import { listBinsForLocation } from "@/lib/bins/queries";
import { getLocation } from "@/lib/locations/queries";
import { InventorySearch } from "@/components/inventory-search";

export const dynamic = "force-dynamic";

type LocationPageProps = {
  params: Promise<{ locationId: string }>;
  searchParams: Promise<{ error?: string; notice?: string }>;
};

export default async function LocationPage({ params, searchParams }: LocationPageProps) {
  await requireSharedSession();
  const { locationId } = await params;
  const [{ error, notice }, location, binList] = await Promise.all([
    searchParams,
    getLocation(locationId),
    listBinsForLocation(locationId),
  ]);
  if (!location) notFound();

  return (
    <main className="dashboard-shell">
      <nav className="detail-nav">
        <Link className="back-link" href="/">← All locations</Link>
        <div className="detail-actions">
          <Link className="secondary-link" href={`/print/locations/${location.id}`}>Print labels</Link>
          <Link className="secondary-link" href={`/locations/${location.id}/edit`}>Edit location</Link>
        </div>
      </nav>
      <InventorySearch compact />

      <header className="location-header">
        <p className="eyebrow">Storage location</p>
        <h1>{location.name}</h1>
        {location.description ? <p>{location.description}</p> : null}
      </header>

      {error ? <p className="status-message error-message" role="alert">{error}</p> : null}
      {notice ? <p className="status-message success-message" role="status">{notice}</p> : null}

      <div className="dashboard-grid">
        <section aria-labelledby="bins-heading">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Numbered containers</p>
              <h2 id="bins-heading">Bins</h2>
            </div>
            <span className="count-badge">{binList.length}</span>
          </div>

          {binList.length === 0 ? (
            <div className="empty-state">
              <span aria-hidden="true">□</span>
              <h3>No bins here yet</h3>
              <p>Add the first one and it will automatically become Bin 001.</p>
            </div>
          ) : (
            <div className="bin-grid">
              {binList.map((bin) => (
                <Link className="bin-card" href={`/bins/${bin.id}`} key={bin.id}>
                  <span className="bin-number">{formatBinNumber(bin.number)}</span>
                  <div>
                    <h3>Bin {formatBinNumber(bin.number)}</h3>
                    <p>{bin.description || "No description yet"}</p>
                    <small>{bin.itemCount} {bin.itemCount === 1 ? "item" : "items"}</small>
                  </div>
                  <span aria-hidden="true">→</span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <aside className="create-panel" aria-labelledby="add-bin-heading">
          <p className="eyebrow">Next in sequence</p>
          <h2 id="add-bin-heading">Add a bin</h2>
          <p className="section-intro">
            The number is assigned automatically and is never reused.
          </p>
          <form action={`/api/locations/${location.id}/bins`} method="post" className="stacked-form">
            <label htmlFor="description">Description <span>(optional)</span></label>
            <textarea
              id="description"
              name="description"
              placeholder="Camping and outdoor equipment"
              maxLength={500}
              rows={4}
            />
            <button type="submit">Add next bin</button>
          </form>
        </aside>
      </div>
    </main>
  );
}
