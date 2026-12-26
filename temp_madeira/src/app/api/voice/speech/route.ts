import { BadRequest, clientIp, limited, route } from "@/lib/http";
import { isLang } from "@/lib/voice/lang";
import { speak, VoiceUnavailable } from "@/lib/voice/server";
import { toSpeech } from "@/lib/voice/speech-text";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** POST {text, lang, voice, speed, quick}: одно предложение в WAV. Ответ звучит по мере готовности предложений. */
export const POST = route(async (req) => {
  if (limited(`tts:${clientIp(req)}`, 120, 60000)) return Response.json({ error: "Слишком много фраз подряд. Подождите минуту." }, { status: 429 });
  const b = (await req.json()) as { text?: string; lang?: string; voice?: string; speed?: number; quick?: boolean };
  if (!isLang(b.lang) || typeof b.text !== "string" || b.text.length > 900) throw new BadRequest("Нужны text до 900 символов и lang: ru, pt или en");
  const text = toSpeech(b.text, b.lang);
  if (!/\p{L}/u.test(text)) throw new BadRequest("В тексте нет слов");
  try {
    const audio = await speak({ text, lang: b.lang, voice: b.voice === "f" ? "f" : "m", speed: Math.min(1.5, Math.max(0.7, Number(b.speed) || 1)), quick: b.quick === true }, req.signal);
    return new Response(new Uint8Array(audio), { headers: { "content-type": "audio/wav", "cache-control": "no-store" } });
  } catch (e) {
    if (e instanceof VoiceUnavailable) return Response.json({ error: e.message }, { status: 503 });
    throw e;
  }
});
