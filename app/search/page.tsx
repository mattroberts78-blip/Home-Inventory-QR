import Link from "next/link";
import { requireSharedSession } from "@/lib/auth/session";
import { formatBinNumber } from "@/lib/bins/validation";
import { normalizeSearchQuery } from "@/lib/search/input";
import { searchInventory } from "@/lib/search/queries";
import { InventorySearch } from "@/components/inventory-search";

export const dynamic = "force-dynamic";

type SearchPageProps = {
  searchParams: Promise<{ q?: string | string[] }>;
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  await requireSharedSession();
  const parameters = await searchParams;
  const query = normalizeSearchQuery(parameters.q);
  const results = await searchInventory(query);

  return (
    <main className="search-page-shell">
      <Link className="back-link" href="/">← Storage locations</Link>
      <header className="search-header">
        <p className="eyebrow">Find anything</p>
        <h1>Search inventory</h1>
        <InventorySearch defaultValue={query} />
      </header>

      {!query ? (
        <section className="empty-state search-empty-state">
          <span aria-hidden="true">⌕</span>
          <h2>What are you looking for?</h2>
          <p>Try an item, tag, location, or a number such as “Bin 002.”</p>
        </section>
      ) : results.length === 0 ? (
        <section className="empty-state search-empty-state">
          <span aria-hidden="true">∅</span>
          <h2>No matches for “{query}”</h2>
          <p>Try a shorter name, a different tag, or the storage location.</p>
        </section>
      ) : (
        <section aria-labelledby="results-heading" className="search-results-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Matches for “{query}”</p>
              <h2 id="results-heading">Search results</h2>
            </div>
            <span className="count-badge">{results.length}</span>
          </div>

          <div className="search-result-list">
            {results.map((result) => {
              const tagNames = result.tagNames?.split(",").filter(Boolean) ?? [];
              const number = formatBinNumber(result.binNumber);
              return (
                <article className="search-result-card" key={result.id}>
                  <div className="quantity-badge" aria-label={`Quantity ${result.quantity}`}>
                    {result.quantity}×
                  </div>
                  <div className="search-result-copy">
                    <h3>{result.name}</h3>
                    {result.description ? <p>{result.description}</p> : null}
                    <div className="result-location">
                      <Link href={`/locations/${result.locationId}`}>{result.locationName}</Link>
                      <span aria-hidden="true">›</span>
                      <Link href={`/bins/${result.binId}`}>Bin {number}</Link>
                    </div>
                    {tagNames.length > 0 ? (
                      <div className="tag-list" aria-label="Tags">
                        {tagNames.map((tag) => <span key={tag}>{tag}</span>)}
                      </div>
                    ) : null}
                  </div>
                  <Link className="edit-result-link" href={`/items/${result.id}/edit`}>Edit</Link>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}
