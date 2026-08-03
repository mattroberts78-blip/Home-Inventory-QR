import { LABEL_PRESETS, type LabelPreset } from "@/lib/print/labels";

type LabelSizeSelectorProps = {
  selected: LabelPreset;
};

export function LabelSizeSelector({ selected }: LabelSizeSelectorProps) {
  return (
    <form method="get" className="label-size-form">
      <label htmlFor="label-size">Avery label size</label>
      <div>
        <select id="label-size" name="size" defaultValue={selected.id}>
          {Object.values(LABEL_PRESETS).map((preset) => (
            <option value={preset.id} key={preset.id}>
              {preset.name} — {preset.description}
            </option>
          ))}
        </select>
        <button type="submit">Apply size</button>
      </div>
    </form>
  );
}
