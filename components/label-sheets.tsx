import type { CSSProperties } from "react";
import { BinLabel } from "@/components/bin-label";
import { chunkLabels, type LabelPreset } from "@/lib/print/labels";

type LabelSheetsProps = {
  bins: Array<{ id: string; number: number; description: string }>;
  locationName: string;
  preset: LabelPreset;
};

export function LabelSheets({ bins, locationName, preset }: LabelSheetsProps) {
  const sheetWidth = preset.columns * preset.width + (preset.columns - 1) * preset.columnGap;
  const sheetStyle = {
    "--label-width": `${preset.width}in`,
    "--label-height": `${preset.height}in`,
    gridTemplateColumns: `repeat(${preset.columns}, ${preset.width}in)`,
    gridAutoRows: `${preset.height}in`,
    columnGap: `${preset.columnGap}in`,
    width: `${sheetWidth}in`,
  } as CSSProperties;

  return (
    <div className={`label-sheets label-preset-${preset.id}`}>
      {chunkLabels(bins, preset.columns * preset.rows).map((sheet, index) => (
        <section
          className="label-sheet"
          aria-label={`Label sheet ${index + 1}`}
          key={sheet[0]?.id}
          style={sheetStyle}
        >
          {sheet.map((bin) => (
            <BinLabel bin={bin} locationName={locationName} key={bin.id} />
          ))}
        </section>
      ))}
    </div>
  );
}
