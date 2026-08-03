import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSharedSession } from "@/lib/auth/session";
import { getLocation } from "@/lib/locations/queries";
import { ConfirmSubmitButton } from "@/components/confirm-submit-button";

export const dynamic = "force-dynamic";

type EditLocationPageProps = {
  params: Promise<{ locationId: string }>;
  searchParams: Promise<{ error?: string }>;
};

export default async function EditLocationPage({ params, searchParams }: EditLocationPageProps) {
  await requireSharedSession();
  const { locationId } = await params;
  const { error } = await searchParams;
  const location = await getLocation(locationId);
  if (!location) notFound();

  return (
    <main className="editor-shell">
      <Link className="back-link" href="/">← Back to locations</Link>
      <section className="editor-card">
        <p className="eyebrow">Storage location</p>
        <h1>Edit {location.name}</h1>
        <p className="section-intro">Update the label your household uses for this space.</p>

        {error ? <p className="status-message error-message" role="alert">{error}</p> : null}

        <form action={`/api/locations/${location.id}`} method="post" className="stacked-form">
          <input type="hidden" name="intent" value="update" />
          <label htmlFor="name">Location name</label>
          <input id="name" name="name" defaultValue={location.name} maxLength={80} required />
          <label htmlFor="description">Description <span>(optional)</span></label>
          <textarea
            id="description"
            name="description"
            defaultValue={location.description}
            maxLength={500}
            rows={4}
          />
          <button type="submit">Save changes</button>
        </form>

        <div className="danger-zone">
          <div>
            <h2>Delete location</h2>
            <p>This works only when the location contains no bins.</p>
          </div>
          <form action={`/api/locations/${location.id}`} method="post">
            <input type="hidden" name="intent" value="delete" />
            <ConfirmSubmitButton message={`Delete ${location.name}? This cannot be undone.`}>
              Delete
            </ConfirmSubmitButton>
          </form>
        </div>
      </section>
    </main>
  );
}
