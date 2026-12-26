import { BadRequest, clientIp, limited, route } from "@/lib/http";
import { detectLang, isLang } from "@/lib/voice/lang";
import { transcribe, VoiceUnavailable } from "@/lib/voice/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** POST: тело PCM 16 бит, 16 кГц, моно, до 30 секунд. Звук распознаётся в памяти и нигде не сохраняется. */
export const POST = route(async (req) => {
  if (limited(`stt:${clientIp(req)}`, 60, 60000)) return Response.json({ error: "Слишком много реплик подряд. Подождите минуту." }, { status: 429 });
  const body = await req.arrayBuffer();
  if (body.byteLength < 3200 || body.byteLength > 32000 * 31 || body.byteLength % 2) throw new BadRequest("Нужен звук PCM 16 кГц длиной от 0,1 до 30 секунд");
  const hint = new URL(req.url).searchParams.get("lang");
  try {
    const { text, ms } = await transcribe(new Int16Array(body), req.signal);
    // Кашель и «угу» не вопрос.
    const noise = !/\p{L}{2}/u.test(text) || /^(?:угу|ага|мм+|э+м*|а+|хм+|hm+|uh+|um+|mm+|mhm|yeah|ah+)[.!?…]*$/iu.test(text);
    return Response.json({ text: noise ? "" : text, lang: detectLang(text, isLang(hint) ? hint : "ru"), ms, seconds: body.byteLength / 32000 });
  } catch (e) {
    if (e instanceof VoiceUnavailable) return Response.json({ error: e.message }, { status: 503 });
    throw e;
  }
});
