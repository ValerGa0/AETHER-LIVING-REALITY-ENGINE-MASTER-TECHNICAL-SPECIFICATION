/**
 * Подключение языковой модели.
 * 1. Свой OpenAI-совместимый сервер: AI_BASE_URL, AI_MODEL и при необходимости AI_API_KEY (подходит и локальная Ollama).
 * 2. Без настроек: бесплатный открытый доступ Pollinations, ключ не нужен.
 *    Его рамки: один ответ в 45 секунд на сеть, 100 ответов в сутки, запрос до 16 000 знаков.
 */
export interface ToolCall {
  id: string;
  type: "function";
  function: { name: string; arguments: string };
}
export interface ChatMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string;
  tool_calls?: ToolCall[];
  tool_call_id?: string;
}
export interface ToolDef {
  type: "function";
  function: { name: string; description: string; parameters: object };
}

interface Provider {
  /** Бесплатный общий доступ: один вызов на вопрос, без цикла инструментов. */
  free: boolean;
  maxChars: number;
  name: string;
  url: string;
  model: string;
  key?: string;
}

export function providers(): Provider[] {
  const list: Provider[] = [];
  const { AI_BASE_URL, AI_MODEL, AI_API_KEY } = process.env;
  if (AI_BASE_URL && AI_MODEL)
    list.push({ free: false, maxChars: 60000, name: new URL(AI_BASE_URL).host, url: `${AI_BASE_URL.replace(/\/$/, "")}/chat/completions`, model: AI_MODEL, key: AI_API_KEY });
  list.push({ free: true, maxChars: 15000, name: "Pollinations", url: "https://text.pollinations.ai/openai", model: "openai" });
  return list;
}

export class ModelLimit extends Error {}

const FREE_GAP = 45000;
const slot = ((globalThis as typeof globalThis & { __madeiraSlot?: { freeAt: number } }).__madeiraSlot ??= { freeAt: 0 });

/** Через сколько секунд освободится бесплатный доступ. Для своего сервера всегда 0. */
export const modelWait = () => (providers()[0].free ? Math.max(0, Math.ceil((slot.freeAt - Date.now()) / 1000)) : 0);

export interface Completion {
  content: string;
  toolCalls: ToolCall[];
  provider: string;
  model: string;
}

/** Сокращает последнее сообщение, если запрос не помещается в рамки поставщика. */
function fit(messages: ChatMessage[], max: number) {
  const out = messages.map((m) => ({ ...m }));
  const size = () => out.reduce((s, m) => s + m.content.length, 0);
  while (out.length > 2 && size() > max && out[1].role !== "tool" && !out[1].tool_calls) out.splice(1, 1);
  const extra = size() - max;
  const last = out[out.length - 1];
  const cut = last.content.lastIndexOf("\n\nВОПРОС\n");
  if (extra > 0 && cut > extra) last.content = last.content.slice(0, cut - extra - 40) + "\n(часть фактов опущена)" + last.content.slice(cut);
  return out;
}

const pause = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => (clearTimeout(t), reject(new DOMException("Отменено", "AbortError"))), { once: true });
  });

interface Options {
  tools?: ToolDef[];
  maxTokens?: number;
  /** Дольше этого не ждём свободного места, секунды. */
  maxWait?: number;
  signal?: AbortSignal;
  onWait?: (seconds: number) => void;
  /** Если задано, ответ приходит по частям. */
  onDelta?: (text: string) => void;
}

/** Читает поток SSE и отдаёт текст кусками, скрытые рассуждения отбрасывает. */
async function readStream(res: Response, onDelta: (t: string) => void) {
  const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
  let buf = "";
  let content = "";
  let model: string | undefined;
  let hidden = false;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += value;
    const lines = buf.split("\n");
    buf = lines.pop()!;
    for (const line of lines) {
      const data = line.startsWith("data:") ? line.slice(5).trim() : "";
      if (!data || data === "[DONE]") continue;
      let json: { model?: string; error?: { message?: string }; choices?: { delta?: { content?: string | null } }[] };
      try {
        json = JSON.parse(data);
      } catch {
        continue;
      }
      if (json.error) throw new Error(json.error.message ?? "Ошибка в потоке ответа");
      model ??= json.model;
      let piece = json.choices?.[0]?.delta?.content ?? "";
      if (piece.includes("<think>")) hidden = true;
      if (hidden) {
        const end = piece.indexOf("</think>");
        if (end < 0) continue;
        piece = piece.slice(end + 8);
        hidden = false;
      }
      if (!piece) continue;
      content += piece;
      onDelta(piece);
    }
  }
  return { content: content.trim(), model };
}

export async function complete(messages: ChatMessage[], opts: Options = {}): Promise<Completion> {
  let last: unknown = new Error("Модель не настроена");
  for (const p of providers()) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        if (p.free) {
          const wait = modelWait();
          if (wait > (opts.maxWait ?? 60)) throw new ModelLimit(`${p.name}: бесплатный доступ освободится через ${wait} с`);
          if (wait > 0) {
            opts.onWait?.(wait);
            await pause(wait * 1000, opts.signal);
          }
          slot.freeAt = Date.now() + FREE_GAP;
        }
        const res = await fetch(p.url, {
          method: "POST",
          headers: { "content-type": "application/json", ...(p.key ? { authorization: `Bearer ${p.key}` } : {}) },
          body: JSON.stringify({
            model: p.model,
            messages: fit(messages, p.maxChars),
            temperature: 0.3,
            max_tokens: Math.min(opts.maxTokens ?? 1400, p.free ? 1500 : 4000),
            ...(opts.onDelta ? { stream: true } : {}),
            ...(opts.tools?.length && !p.free ? { tools: opts.tools, tool_choice: "auto" } : {}),
          }),
          signal: AbortSignal.any([AbortSignal.timeout(75000), ...(opts.signal ? [opts.signal] : [])]),
          cache: "no-store",
        });
        if (!res.ok) {
          const body = await res.text();
          const retry = Number(res.headers.get("retry-after")) || Number(/Retry after (\d+)s/.exec(body)?.[1]) || 0;
          if (res.status === 402 || res.status === 429) {
            // Место занято раньше, чем мы думали: запоминаем настоящее время и пробуем ещё раз, если ждать недолго.
            if (p.free) slot.freeAt = Date.now() + Math.max(retry, 5) * 1000;
            if (retry > 0 && retry <= (opts.maxWait ?? 60) && attempt < 2) {
              if (!p.free) await pause(retry * 1000, opts.signal);
              continue;
            }
            throw new ModelLimit(`${p.name}: исчерпан лимит бесплатных ответов`);
          }
          throw new Error(`${p.name}: HTTP ${res.status}`);
        }
        if (opts.onDelta && res.headers.get("content-type")?.includes("event-stream")) {
          const r = await readStream(res, opts.onDelta);
          if (!r.content) throw new Error(`${p.name}: пустой ответ`);
          return { content: r.content, toolCalls: [], provider: p.name, model: r.model?.split("/").pop() ?? p.model };
        }
        const json = (await res.json()) as { model?: string; choices?: { message?: { content?: string | null; tool_calls?: ToolCall[] | null } }[] };
        const m = json.choices?.[0]?.message;
        const content = (m?.content ?? "").replace(/<think>[\s\S]*?<\/think>/g, "").trim();
        if (!content && !m?.tool_calls?.length) throw new Error(`${p.name}: пустой ответ`);
        if (content) opts.onDelta?.(content);
        return { content, toolCalls: m?.tool_calls ?? [], provider: p.name, model: json.model?.split("/").pop() ?? p.model };
      } catch (e) {
        if (opts.signal?.aborted) throw e;
        last = e;
        break;
      }
    }
  }
  throw last;
}

/** Проверка без расхода лимита: читаем список моделей. Успех или сбой настоящих ответов пишет оркестратор. */
export async function probeModel() {
  const p = providers()[0];
  const url = p.free ? "https://text.pollinations.ai/models" : p.url.replace(/\/chat\/completions$/, "/models");
  const res = await fetch(url, { headers: p.key ? { authorization: `Bearer ${p.key}` } : {}, signal: AbortSignal.timeout(12000), cache: "no-store" });
  if (!res.ok) throw new Error(`${p.name}: HTTP ${res.status}`);
  return { provider: p.name, free: p.free };
}
