import { coords, route } from "@/lib/http";
import { profile } from "@/lib/geo/dem";
import { haversine } from "@/lib/geo/util";

export const dynamic = "force-dynamic";

/** GET /api/geo/profile?lat=&lon=&lat2=&lon2=: высоты вдоль прямой. */
export const GET = route(async (req) => {
  const q = new URL(req.url).searchParams;
  const a = coords(q);
  const b = coords(q, "lat2", "lon2");
  const points = await profile([a.lon, a.lat], [b.lon, b.lat]);
  return Response.json({ distanceM: haversine(a.lat, a.lon, b.lat, b.lon), points: points.map((p) => ({ t: p.t, h: Math.round(p.h) })) });
});
