export function buildBinUrl(origin: string, binId: string) {
  const url = new URL(`/bins/${encodeURIComponent(binId)}`, origin);
  return url.toString();
}
