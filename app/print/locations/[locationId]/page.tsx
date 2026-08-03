import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LabelSheets } from "@/components/label-sheets";
import { LabelSizeSelector } from "@/components/label-size-selector";
import { PrintButton } from "@/components/print-button";
import { requireSharedSession } from "@/lib/auth/session";
import { listBinsForLocation } from "@/lib/bins/queries";
import { getLocation } from "@/lib/locations/queries";
import { getLabelPreset } from "@/lib/print/labels";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Print Bin Labels · Home Inventory",
  robots: { index: false, follow: false },
};

type PrintLocationPageProps = {
  params: Promise<{ locationId: string }>;
  searchParams: Promise<{ size?: string | string[] }>;
};

export default async function PrintLocationPage({ params, searchParams }: PrintLocationPageProps) {
  const { locationId } = await params;
  const preset = getLabelPreset((await searchParams).size);
  await requireSharedSession(`/print/locations/${locationId}?size=${preset.id}`);
  const [location, bins] = await Promise.all([
    getLocation(locationId),
    listBinsForLocation(locationId),
  ]);
  if (!location) notFound();

  return (
    <main className="print-page">
      <header className="print-toolbar">
        <div>
          <Link className="back-link" href={`/locations/${location.id}`}>← {location.name}</Link>
          <h1>Print {location.name} labels</h1>
          <p>{preset.name} · {preset.description} · print at 100% scale</p>
          <LabelSizeSelector selected={preset} />
        </div>
        {bins.length > 0 ? <PrintButton /> : null}
      </header>

      {bins.length === 0 ? (
        <section className="empty-state print-empty-state">
          <h2>No labels to print</h2>
          <p>Add a bin to this location first.</p>
        </section>
      ) : (
        <LabelSheets bins={bins} locationName={location.name} preset={preset} />
      )}
    </main>
  );
}
