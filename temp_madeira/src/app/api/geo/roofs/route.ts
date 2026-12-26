import { route } from "@/lib/http";
import { roofImage } from "@/lib/buildings";

export const dynamic = "force-dynamic";

/** GET /api/geo/roofs?x=&y= — настоящий снимок Esri World Imagery на весь тайл. Им текстурируются крыши зданий. */
export const GET = route(async (req) => {
  const q = new URL(req.url).searchParams;
  const x = Number(q.get("x"));
  const y = Number(q.get("y"));
  if (!Number.isInteger(x) || !Number.isInteger(y) || x < 7410 || x > 7432 || y < 6580 || y > 6630) return Response.json({ error: "Тайл вне архипелага" }, { status: 400 });
  const img = await roofImage(x, y);
  if (!img) return Response.json({ error: "Снимок для текстур сейчас недоступен. Крыши будут показаны цветом стен." }, { status: 503 });
  return new Response(new Uint8Array(img.buf), { headers: { "content-type": img.type, "cache-control": "public, max-age=604800" } });
});
