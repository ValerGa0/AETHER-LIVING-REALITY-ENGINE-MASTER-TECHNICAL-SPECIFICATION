import { route } from "@/lib/http";
import { voiceStatus, wakeVoice } from "@/lib/voice/server";

export const dynamic = "force-dynamic";

/** GET /api/voice: состояние голосового движка. ?wake=1 заранее загружает модели в память. */
export const GET = route(async (req) => {
  if (new URL(req.url).searchParams.has("wake")) void wakeVoice().catch(() => {});
  return Response.json(voiceStatus());
});
