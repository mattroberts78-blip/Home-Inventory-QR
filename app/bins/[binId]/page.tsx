import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSharedSession } from "@/lib/auth/session";
import { getBin } from "@/lib/bins/queries";
import { formatBinNumber } from "@/lib/bins/validation";
import { listItemsForBin } from "@/lib/items/queries";
import { InventorySearch } from "@/components/inventory-search";
import { ConfirmSubmitButton } from "@/components/confirm-submit-button";

export const dynamic = "force-dynamic";

type BinPageProps = {
  params: Promise<{ binId: string }>;
  searchParams: Promise<{ error?: string; notice?: string }>;
};

export default async function BinPage({ params, searchParams }: BinPageProps) {
  const { binId } = await params;
  await requireSharedSession(`/bins/${binId}`);
  const [{ error, notice }, bin, itemList] = await Promise.all([
    searchParams,
    getBin(binId),
    listItemsForBin(binId),
  ]);
  if (!bin) notFound();
  const number = formatBinNumber(bin.number);

  return (
    <main className="bin-page-shell">
      <Link className="back-link" href={`/locations/${bin.locationId}`}>← {bin.locationName}</Link>
      <InventorySearch compact />

      {error ? <p className="status-message error-message" role="alert">{error}</p> : null}
      {notice ? <p className="status-message success-message" role="status">{notice}</p> : null}

      <section className="bin-hero">
        <div className="bin-hero-number" aria-label={`Bin ${number}`}>{number}</div>
        <div>
          <p className="eyebrow">{bin.locationName}</p>
          <h1>Bin {number}</h1>
          <p>{bin.description || "Add a short description to make this bin easier to recognize."}</p>
        </div>
      </section>

      <section className="qr-panel" aria-labelledby="qr-heading">
        <div>
          <p className="eyebrow">Permanent bin link</p>
          <h2 id="qr-heading">Scan to open Bin {number}</h2>
          <p>
            This code keeps working if the location name or bin description changes.
            Use a 4 × 2 inch address label for the clearest scan.
          </p>
          <Link className="print-label-link" href={`/print/bins/${bin.id}`}>Print this label</Link>
        </div>
        {/* A plain image preserves the package-generated SVG exactly when printing. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/api/bins/${bin.id}/qr`}
          alt={`QR code that opens ${bin.locationName}, Bin ${number}`}
          width={180}
          height={180}
        />
      </section>

      <div className="dashboard-grid bin-content-grid">
        <section aria-labelledby="items-heading">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Contents</p>
              <h2 id="items-heading">Items</h2>
            </div>
            <span className="count-badge">{itemList.length}</span>
          </div>

          {itemList.length === 0 ? (
            <div className="empty-state compact-empty-state">
              <span aria-hidden="true">◇</span>
              <h3>This bin is empty</h3>
              <p>Add the first item using the form.</p>
            </div>
          ) : (
            <div className="item-list">
              {itemList.map((item) => (
                <article className="item-card" key={item.id}>
                  <div className="quantity-badge" aria-label={`Quantity ${item.quantity}`}>{item.quantity}×</div>
                  <div className="item-copy">
                    <h3>{item.name}</h3>
                    {item.description ? <p>{item.description}</p> : null}
                    {item.tags.length > 0 ? (
                      <div className="tag-list" aria-label="Tags">
                        {item.tags.map((tag) => <span key={tag}>{tag}</span>)}
                      </div>
                    ) : null}
                  </div>
                  <Link href={`/items/${item.id}/edit`} aria-label={`Edit ${item.name}`}>Edit</Link>
                </article>
              ))}
            </div>
          )}
        </section>

        <aside className="create-panel" aria-labelledby="add-item-heading">
          <p className="eyebrow">Record the contents</p>
          <h2 id="add-item-heading">Add an item</h2>
          <form action={`/api/bins/${bin.id}/items`} method="post" className="stacked-form item-form">
            <label htmlFor="name">Item name</label>
            <input id="name" name="name" placeholder="Extension cords" maxLength={120} required />
            <div className="quantity-field">
              <label htmlFor="quantity">Quantity</label>
              <input id="quantity" name="quantity" type="number" min={1} max={9999} defaultValue={1} required />
            </div>
            <label htmlFor="description">Description <span>(optional)</span></label>
            <textarea id="description" name="description" placeholder="Orange, 25 feet" maxLength={1000} rows={3} />
            <label htmlFor="tags">Tags <span>(comma separated)</span></label>
            <input id="tags" name="tags" placeholder="tools, electrical" />
            <button type="submit">Add item</button>
          </form>
        </aside>
      </div>

      <section className="editor-card bin-settings">
        <p className="eyebrow">Bin settings</p>
        <h2>Edit Bin {number}</h2>
        <form action={`/api/bins/${bin.id}`} method="post" className="stacked-form">
          <input type="hidden" name="intent" value="update" />
          <label htmlFor="bin-description">Description</label>
          <textarea id="bin-description" name="description" defaultValue={bin.description} maxLength={500} rows={3} />
          <button type="submit">Save bin</button>
        </form>

        <div className="danger-zone">
          <div>
            <h2>Delete Bin {number}</h2>
            <p>This works only when the bin contains no items.</p>
          </div>
          <form action={`/api/bins/${bin.id}`} method="post">
            <input type="hidden" name="intent" value="delete" />
            <ConfirmSubmitButton message={`Delete Bin ${number}? Its number will not be reused.`}>
              Delete
            </ConfirmSubmitButton>
          </form>
        </div>
      </section>
    </main>
  );
}
