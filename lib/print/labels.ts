export const LABELS_PER_SHEET = 10;

export const LABEL_PRESETS = {
  "5160": {
    id: "5160",
    name: "Avery 5160 / 8160",
    description: "1 × 2⅝ in · 30 per sheet",
    width: 2.625,
    height: 1,
    columns: 3,
    rows: 10,
    columnGap: 0.125,
  },
  "5163": {
    id: "5163",
    name: "Avery 5163 / 8163",
    description: "2 × 4 in · 10 per sheet",
    width: 4,
    height: 2,
    columns: 2,
    rows: 5,
    columnGap: 0.125,
  },
  "5164": {
    id: "5164",
    name: "Avery 5164 / 8164",
    description: "3⅓ × 4 in · 6 per sheet",
    width: 4,
    height: 10 / 3,
    columns: 2,
    rows: 3,
    columnGap: 0.125,
  },
  "5168": {
    id: "5168",
    name: "Avery 5168 / 8168",
    description: "3½ × 5 in · 4 per sheet",
    width: 3.5,
    height: 5,
    columns: 2,
    rows: 2,
    columnGap: 0.5,
  },
} as const;

export type LabelPreset = (typeof LABEL_PRESETS)[keyof typeof LABEL_PRESETS];

export function getLabelPreset(value: string | string[] | undefined): LabelPreset {
  const candidate = Array.isArray(value) ? value[0] : value;
  return LABEL_PRESETS[candidate as keyof typeof LABEL_PRESETS] ?? LABEL_PRESETS["5163"];
}

export function chunkLabels<T>(labels: T[], size = LABELS_PER_SHEET) {
  if (!Number.isInteger(size) || size < 1) {
    throw new Error("Label sheet size must be a positive whole number.");
  }

  const sheets: T[][] = [];
  for (let index = 0; index < labels.length; index += size) {
    sheets.push(labels.slice(index, index + size));
  }
  return sheets;
}
