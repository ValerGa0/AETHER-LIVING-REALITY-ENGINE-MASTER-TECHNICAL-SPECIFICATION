import { clientIp, limited, requireWorkspace, route, workspaceOf } from "@/lib/http";
import { sourceDef } from "@/lib/connectors/registry";
import { listSources, refresh, setDisabled } from "@/lib/connectors/runtime";

export const dynamic = "force-dynamic";
export const maxDuration = 180;

export const GET = route(async (req) => Response.json(await listSources(workspaceOf(req))));

/** POST {id, action: "refresh" | "disable" | "enable"}. Отключение действует только в своём рабочем пространстве. */
export const POST = route(async (req) => {
  const ws = requireWorkspace(req);
  const { id, action } = (await req.json()) as { id: string; action: string };
  if (!sourceDef(id)) return Response.json({ error: "Неизвестный источник" }, { status: 404 });
  if (action === "disable" || action === "enable") await setDisabled(ws, id, action === "disable");
  else if (action === "refresh") {
    const heavy = id === "osm-geodata" || id === "irig-admin";
    if (limited(`refresh:${id}:${heavy ? "all" : clientIp(req)}`, 1, heavy ? 600000 : 8000))
      return Response.json({ error: heavy ? "Полную сверку можно запускать раз в 10 минут." : "Источник только что проверяли. Повторите через несколько секунд." }, { status: 429 });
    await refresh(id).catch(() => {});
  } else return Response.json({ error: "Неизвестное действие" }, { status: 400 });
  return Response.json(await listSources(ws));
});
