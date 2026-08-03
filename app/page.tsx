import Link from "next/link";
import { requireSharedSession } from "@/lib/auth/session";
import { listLocations } from "@/lib/locations/queries";
import { InventorySearch } from "@/components/inventory-search";

export const dynamic = "force-dynamic";

type HomePageProps = {
  searchParams: Promise<{ error?: string; notice?: string }>;
};

export default async function Home({ searchParams }: HomePageProps) {
  await requireSharedSession();
  const [{ error, notice }, locationList] = await Promise.all([
    searchParams,
    listLocations(),
  ]);

  return (
    <main className="dashboard-shell">
      <nav className="app-nav" aria-label="Primary navigation">
        <div>
          <p className="eyebrow">Home Inventory</p>
          <h1>Storage locations</h1>
        </div>
        <form action="/api/auth/logout" method="post">
          <button className="secondary-button" type="submit">Log out</button>
        </form>
      </nav>

      <InventorySearch />

      {error ? <p className="status-message error-message" role="alert">{error}</p> : null}
      {notice ? <p className="status-message success-message" role="status">{notice}</p> : null}

      <div className="dashboard-grid">
        <section aria-labelledby="locations-heading">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Your spaces</p>
              <h2 id="locations-heading">Where things live</h2>
            </div>
            <span className="count-badge">{locationList.length}</span>
          </div>

          {locationList.length === 0 ? (
            <div className="empty-state">
              <span aria-hidden="true">⌂</span>
              <h3>Start with a room or storage area</h3>
              <p>Good examples are Garage, Attic, Basement, or Hall Closet.</p>
            </div>
          ) : (
            <div className="location-list">
              {locationList.map((location) => (
                <article className="location-card" key={location.id}>
                  <div className="location-icon" aria-hidden="true">
                    {location.name.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="location-copy">
                    <h3>{location.name}</h3>
                    <p>{location.description || "No description yet"}</p>
                    <span>{location.binCount} {location.binCount === 1 ? "bin" : "bins"}</span>
                  </div>
                  <div className="location-actions">
                    <Link href={`/locations/${location.id}`}>Open</Link>
                    <Link href={`/locations/${location.id}/edit`} aria-label={`Edit ${location.name}`}>Edit</Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <aside className="create-panel" aria-labelledby="add-location-heading">
          <p className="eyebrow">Add a space</p>
          <h2 id="add-location-heading">New location</h2>
          <p className="section-intro">Use the name your family naturally says out loud.</p>
          <form action="/api/locations" method="post" className="stacked-form">
            <label htmlFor="name">Location name</label>
            <input id="name" name="name" placeholder="Garage" maxLength={80} required />
            <label htmlFor="description">Description <span>(optional)</span></label>
            <textarea
              id="description"
              name="description"
              placeholder="Shelving along the north wall"
              maxLength={500}
              rows={4}
            />
            <button type="submit">Add location</button>
          </form>
        </aside>
      </div>
    </main>
  );
}
