import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LabelSheets } from "@/components/label-sheets";
import { LabelSizeSelector } from "@/components/label-size-selector";
import { PrintButton } from "@/components/print-button";
import { requireSharedSession } from "@/lib/auth/session";
import { getBin } from "@/lib/bins/queries";
import { formatBinNumber } from "@/lib/bins/validation";
import { getLabelPreset } from "@/lib/print/labels";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Print Bin Label · Home Inventory",
  robots: { index: false, follow: false },
};

type PrintBinPageProps = {
  params: Promise<{ binId: string }>;
  searchParams: Promise<{ size?: string | string[] }>;
};

export default async function PrintBinPage({ params, searchParams }: PrintBinPageProps) {
  const { binId } = await params;
  const preset = getLabelPreset((await searchParams).size);
  await requireSharedSession(`/print/bins/${binId}?size=${preset.id}`);
  const bin = await getBin(binId);
  if (!bin) notFound();
  const number = formatBinNumber(bin.number);

  return (
    <main className="print-page">
      <header className="print-toolbar">
        <div>
          <Link className="back-link" href={`/bins/${bin.id}`}>← Bin {number}</Link>
          <h1>Print Bin {number}</h1>
          <p>{preset.name} · {preset.description} · print at 100% scale</p>
          <LabelSizeSelector selected={preset} />
        </div>
        <PrintButton />
      </header>
      <LabelSheets bins={[bin]} locationName={bin.locationName} preset={preset} />
    </main>
  );
}
