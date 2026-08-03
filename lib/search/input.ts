export function normalizeSearchQuery(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value;
  return (raw ?? "").trim().replace(/\s+/g, " ").slice(0, 100);
}

export function toLikePattern(query: string) {
  const escaped = query.replace(/[\\%_]/g, (character) => `\\${character}`);
  return `%${escaped}%`;
}

export function binNumberQuery(query: string) {
  return query.replace(/^bin\s*/i, "").trim();
}
