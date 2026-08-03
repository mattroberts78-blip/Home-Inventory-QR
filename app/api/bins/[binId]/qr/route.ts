import QRCode from "qrcode";
import { getBin } from "@/lib/bins/queries";
import { hasSharedSession } from "@/lib/auth/session";
import { buildBinUrl } from "@/lib/qr/urls";

type RouteContext = { params: Promise<{ binId: string }> };

export async function GET(request: Request, context: RouteContext) {
  if (!(await hasSharedSession())) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { binId } = await context.params;
  const bin = await getBin(binId);
  if (!bin) return Response.json({ error: "Bin not found" }, { status: 404 });

  const url = new URL(request.url);
  const destination = buildBinUrl(url.origin, bin.id);
  const svg = await QRCode.toString(destination, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 2,
    width: 512,
    color: { dark: "#17352d", light: "#fffdf8" },
  });

  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "private, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
