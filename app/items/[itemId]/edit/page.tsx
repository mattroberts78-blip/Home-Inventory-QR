import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSharedSession } from "@/lib/auth/session";
import { formatBinNumber } from "@/lib/bins/validation";
import { getItem, listBinChoices } from "@/lib/items/queries";
import { ConfirmSubmitButton } from "@/components/confirm-submit-button";

export const dynamic = "force-dynamic";

type EditItemPageProps = {
  params: Promise<{ itemId: string }>;
  searchParams: Promise<{ error?: string }>;
};

export default async function EditItemPage({ params, searchParams }: EditItemPageProps) {
  await requireSharedSession();
  const { itemId } = await params;
  const [{ error }, item, binChoices] = await Promise.all([
    searchParams,
    getItem(itemId),
    listBinChoices(),
  ]);
  if (!item) notFound();

  return (
    <main className="editor-shell">
      <Link className="back-link" href={`/bins/${item.binId}`}>← Back to bin</Link>
      <section className="editor-card">
        <p className="eyebrow">Inventory item</p>
        <h1>Edit {item.name}</h1>
        <p className="section-intro">Update its details or move it to another bin.</p>

        {error ? <p className="status-message error-message" role="alert">{error}</p> : null}

        <form action={`/api/items/${item.id}`} method="post" className="stacked-form item-form">
          <input type="hidden" name="intent" value="update" />
          <label htmlFor="name">Item name</label>
          <input id="name" name="name" defaultValue={item.name} maxLength={120} required />
          <label htmlFor="quantity">Quantity</label>
          <input id="quantity" name="quantity" type="number" min={1} max={9999} defaultValue={item.quantity} required />
          <label htmlFor="binId">Stored in</label>
          <select id="binId" name="binId" defaultValue={item.binId} required>
            {binChoices.map((bin) => (
              <option value={bin.id} key={bin.id}>
                {bin.locationName} · Bin {formatBinNumber(bin.number)}
              </option>
            ))}
          </select>
          <label htmlFor="description">Description <span>(optional)</span></label>
          <textarea id="description" name="description" defaultValue={item.description} maxLength={1000} rows={4} />
          <label htmlFor="tags">Tags <span>(comma separated)</span></label>
          <input id="tags" name="tags" defaultValue={item.tags.join(", ")} />
          <button type="submit">Save item</button>
        </form>

        <div className="danger-zone">
          <div>
            <h2>Delete item</h2>
            <p>Remove this item from the inventory permanently.</p>
          </div>
          <form action={`/api/items/${item.id}`} method="post">
            <input type="hidden" name="intent" value="delete" />
            <ConfirmSubmitButton message={`Delete ${item.name}? This cannot be undone.`}>
              Delete
            </ConfirmSubmitButton>
          </form>
        </div>
      </section>
    </main>
  );
}
