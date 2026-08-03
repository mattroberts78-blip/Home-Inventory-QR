import { formatBinNumber } from "@/lib/bins/validation";

type BinLabelProps = {
  bin: {
    id: string;
    number: number;
    description: string;
  };
  locationName: string;
};

export function BinLabel({ bin, locationName }: BinLabelProps) {
  const number = formatBinNumber(bin.number);

  return (
    <article className="print-label">
      <div className="label-copy">
        <p className="label-brand">Home Inventory</p>
        <p className="label-location">{locationName}</p>
        <h2>Bin {number}</h2>
        <p className="label-description">{bin.description || "Scan to view contents"}</p>
      </div>
      <div className="label-qr">
        {/* A plain image prints the package-generated QR without transformation. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/api/bins/${bin.id}/qr`}
          alt={`QR code for ${locationName}, Bin ${number}`}
          width={144}
          height={144}
        />
        <span>Scan to open</span>
      </div>
    </article>
  );
}
