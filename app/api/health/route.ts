import { getD1 } from "@/db";
import { ensureInventoryDatabase } from "@/db/initialize";

export async function GET() {
  try {
    await ensureInventoryDatabase();
    await getD1().prepare("SELECT 1 AS healthy").first();
    return Response.json({ status: "ok" }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ status: "unavailable" }, { status: 503 });
  }
}
