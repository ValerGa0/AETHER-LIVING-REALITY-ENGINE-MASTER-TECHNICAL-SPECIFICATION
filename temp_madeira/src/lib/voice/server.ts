import { execFile, fork, type ChildProcess, type ForkOptions } from "node:child_process";
import { createHash } from "node:crypto";
import { once } from "node:events";
import { createWriteStream, existsSync } from "node:fs";
import { mkdir, rename, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import type { Lang, VoiceGender } from "./lang";

/**
 * Голос и слух MADEIRA AI на собственном сервере: без внешних API и без ключей.
 * Слух: NVIDIA Parakeet TDT 0.6B v3, сам определяет язык. Голос: Supertonic 3 (ru, en) и Piper Miro и Dii (pt-PT).
 * Miro и Dii: CC BY-NC-ND 4.0, только некоммерческое использование. Для коммерческого запуска задайте VOICE_PT=tugao,
 * тогда португальский прозвучит голосом tugão с лицензией CC0.
 */
const DIR = process.env.VOICE_DIR || path.join(os.homedir(), ".cache", "madeira-voice");
const RELEASES = "https://github.com/k2-fsa/sherpa-onnx/releases/download";

interface Pack {
  name: string;
  dir: string;
  group: "asr-models" | "tts-models";
  sha256: string;
  bytes: number;
  proof: string;
}
const COMMERCIAL = process.env.VOICE_PT === "tugao";
const piper = (name: string, dir: string, sha256: string, bytes: number): Pack => ({ name, dir, group: "tts-models", sha256, bytes, proof: "tokens.txt" });
const PT_M = COMMERCIAL
  ? piper("португальский голос", "vits-piper-pt_PT-tugao-medium", "6b4f0a7bfc957bef26d6ac0703a8fa1ba659c8ab2df8b294f20206551859070c", 67195014)
  : piper("португальский мужской голос", "vits-piper-pt_PT-miro-high", "4b6d115b184104eb234cc8c955354f3c4af2db04faf18a48862d3dc199c2de31", 67208098);
const PT_F = COMMERCIAL ? PT_M : piper("португальский женский голос", "vits-piper-pt_PT-dii-high", "d0859dd3e4fac69aac33a3e58958d56cd4a8721446d597e21734a7048b977225", 67243408);
const TTS: Pack = { name: "русский и английский голос", dir: "sherpa-onnx-supertonic-3-tts-int8-2026-05-11", group: "tts-models", sha256: "82fa96f91c4ef8abaae3a14a3f4153facf88bed821d1f7331cec2700f432c427", bytes: 128774318, proof: "voice.bin" };
const STT: Pack = { name: "распознавание речи", dir: "sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8", group: "asr-models", sha256: "a2bc508667e1016024d4a335627c1f3d866a0b9e70a2279fed299b18e756e3d1", bytes: 488251891, proof: "tokens.txt" };
const PACKS = [...new Set([TTS, PT_M, PT_F, STT])];
const TOTAL = PACKS.reduce((s, p) => s + p.bytes, 0);
const NEED_MB = 2300;
const IDLE_MS = 20 * 60 * 1000;

export type EnginePhase = "off" | "waiting" | "downloading" | "asleep" | "loading" | "ready" | "error";
type Job = { resolve: (v: never) => void; reject: (e: Error) => void; timer: NodeJS.Timeout };
interface State {
  phase: EnginePhase;
  bytes: number;
  detail: string;
  error: string | null;
  rssMb: number | null;
  child: ChildProcess | null;
  jobs: Map<number, Job>;
  seq: number;
  preparing: Promise<void> | null;
  waking: Promise<void> | null;
  idle: NodeJS.Timeout | null;
  crashes: number[];
  cache: Map<string, Buffer>;
}
const g = globalThis as typeof globalThis & { __madeiraVoice?: State };
const S: State = (g.__madeiraVoice ??= {
  phase: "waiting", bytes: 0, detail: "", error: null, rssMb: null, child: null, jobs: new Map(), seq: 0, preparing: null, waking: null, idle: null, crashes: [], cache: new Map(),
});

export class VoiceUnavailable extends Error {}

/** Сборщик принимает fork(путь) за импорт модуля, поэтому вызываем его через обёртку. */
const launch = (...args: [string, string[], ForkOptions]) => fork(...args);

const text = (e: unknown) => (e instanceof Error ? e.message : String(e));
const installed = (p: Pack) => existsSync(path.join(DIR, p.dir, p.proof));

export function voiceStatus() {
  return {
    phase: S.phase,
    progress: S.phase === "downloading" ? Math.min(0.99, S.bytes / TOTAL) : S.phase === "ready" || S.phase === "asleep" ? 1 : 0,
    detail: S.detail,
    error: S.error,
    rssMb: S.phase === "ready" ? S.rssMb : null,
    sizeMb: Math.round(TOTAL / 1e6),
  };
}

function refuse(reason: string): never {
  S.phase = "off";
  S.error = reason;
  throw new VoiceUnavailable(reason);
}

async function fetchPack(p: Pack) {
  const archive = path.join(DIR, `${p.dir}.part`);
  const box = path.join(DIR, `${p.dir}.new`);
  const res = await fetch(`${RELEASES}/${p.group}/${p.dir}.tar.bz2`, { cache: "no-store", signal: AbortSignal.timeout(40 * 60000) });
  if (!res.ok || !res.body) throw new Error(`Не удалось скачать «${p.name}»: HTTP ${res.status}`);
  const hash = createHash("sha256");
  const out = createWriteStream(archive);
  for await (const chunk of res.body as unknown as AsyncIterable<Uint8Array>) {
    hash.update(chunk);
    S.bytes += chunk.length;
    if (!out.write(chunk)) await once(out, "drain");
  }
  out.end();
  await once(out, "finish");
  if (hash.digest("hex") !== p.sha256) {
    await rm(archive, { force: true });
    throw new Error(`Контрольная сумма «${p.name}» не совпала, файл удалён`);
  }
  await rm(box, { recursive: true, force: true });
  await mkdir(box, { recursive: true });
  await promisify(execFile)("tar", ["xjf", archive, "-C", box]);
  await rm(path.join(DIR, p.dir), { recursive: true, force: true });
  await rename(path.join(box, p.dir), path.join(DIR, p.dir));
  await rm(box, { recursive: true, force: true });
  await rm(archive, { force: true });
}

/** Разовая загрузка моделей, около 0,7 ГБ. Идёт в фоне и не мешает сайту. */
export function prepareVoice(): Promise<void> {
  if (S.phase === "ready" || S.phase === "asleep") return Promise.resolve();
  S.preparing ??= (async () => {
    if (process.env.VOICE_ENGINE === "off") refuse("Серверный голос выключен настройкой VOICE_ENGINE");
    const limit = process.constrainedMemory?.() ?? 0;
    const memory = Math.min(os.totalmem(), limit > 0 ? limit : Infinity) / 1e6;
    if (memory < NEED_MB) refuse(`Серверу не хватает памяти: есть ${Math.round(memory)} МБ, нужно ${NEED_MB} МБ`);
    await mkdir(DIR, { recursive: true });
    S.bytes = PACKS.filter(installed).reduce((s, p) => s + p.bytes, 0);
    for (const p of PACKS) {
      if (installed(p)) continue;
      S.phase = "downloading";
      S.detail = p.name;
      await fetchPack(p);
    }
    S.phase = "asleep";
    S.detail = "";
    S.error = null;
  })()
    .catch((e) => {
      if (!(e instanceof VoiceUnavailable)) {
        S.phase = "error";
        S.error = text(e);
        console.error("[voice]", S.error);
      }
      throw e;
    })
    .finally(() => {
      S.preparing = null;
    });
  return S.preparing;
}

function send<T>(msg: Record<string, unknown>, timeoutMs: number, signal?: AbortSignal): Promise<T> {
  const child = S.child;
  if (!child?.connected) return Promise.reject(new VoiceUnavailable("Голосовой процесс не запущен"));
  const id = ++S.seq;
  return new Promise<T>((resolve, reject) => {
    const drop = (e: Error) => {
      const job = S.jobs.get(id);
      if (!job) return;
      clearTimeout(job.timer);
      S.jobs.delete(id);
      if (child.connected) child.send({ type: "cancel", id });
      reject(e);
    };
    const timer = setTimeout(() => drop(new VoiceUnavailable("Голосовой процесс не ответил вовремя")), timeoutMs);
    S.jobs.set(id, { resolve: resolve as Job["resolve"], reject, timer });
    signal?.addEventListener("abort", () => drop(new DOMException("Отменено", "AbortError")), { once: true });
    child.send({ id, ...msg });
  });
}

function touch() {
  if (S.idle) clearTimeout(S.idle);
  S.idle = setTimeout(() => {
    // Долгая тишина: освобождаем память, следующий разговор разбудит процесс за несколько секунд.
    if (S.phase === "ready") {
      S.phase = "asleep";
      S.child?.kill();
    }
  }, IDLE_MS);
  S.idle.unref?.();
}

export function wakeVoice(): Promise<void> {
  if (S.phase === "ready" && S.child?.connected) {
    touch();
    return Promise.resolve();
  }
  S.waking ??= (async () => {
    await prepareVoice();
    S.crashes = S.crashes.filter((t) => Date.now() - t < 10 * 60000);
    if (S.crashes.length >= 3) {
      S.phase = "error";
      S.error = "Голосовой процесс несколько раз завершился сам, вероятно, не хватило памяти. Попробуйте через 10 минут.";
      throw new VoiceUnavailable(S.error);
    }
    S.phase = "loading";
    const child = launch(path.join(process.cwd(), "voice", "engine.mjs"), [], {
      serialization: "advanced",
      execArgv: ["--max-old-space-size=256"],
      stdio: ["ignore", "ignore", "pipe", "ipc"],
      env: { ...process.env, VOICE_DIR: DIR, STT_DIR: STT.dir, TTS_DIR: TTS.dir, PT_M_DIR: PT_M.dir, PT_F_DIR: PT_F.dir, VOICE_THREADS: process.env.VOICE_THREADS || String(Math.min(4, os.availableParallelism())) },
    });
    let tail = "";
    child.stderr?.on("data", (d: Buffer) => (tail = (tail + d.toString()).slice(-600)));
    child.on("message", (m: { id: number; ok: boolean; error?: string }) => {
      const job = S.jobs.get(m.id);
      if (!job) return;
      clearTimeout(job.timer);
      S.jobs.delete(m.id);
      if (m.ok) job.resolve(m as never);
      else job.reject(new Error(m.error ?? "Ошибка голосового процесса"));
    });
    child.on("exit", (code, sig) => {
      if (S.child !== child) return;
      S.child = null;
      for (const job of S.jobs.values()) {
        clearTimeout(job.timer);
        job.reject(new VoiceUnavailable("Голосовой процесс перезапускается"));
      }
      S.jobs.clear();
      if (S.phase === "asleep") return;
      S.crashes.push(Date.now());
      S.phase = "asleep";
      console.error("[voice] процесс завершился", code ?? sig, tail.split("\n").slice(-3).join(" | "));
    });
    S.child = child;
    const { rssMb } = await send<{ rssMb: number }>({ type: "load" }, 90000);
    S.rssMb = rssMb;
    S.phase = "ready";
    S.error = null;
    touch();
  })()
    .catch((e) => {
      if (S.phase === "loading") {
        S.phase = "error";
        S.error = text(e);
        S.child?.kill();
      }
      throw e;
    })
    .finally(() => {
      S.waking = null;
    });
  return S.waking;
}

export async function transcribe(samples: Int16Array, signal?: AbortSignal) {
  await wakeVoice();
  return send<{ text: string; ms: number }>({ type: "stt", samples }, 30000, signal);
}

/** Номера голосов Supertonic: по разборчивости лучшие среди мужских и женских. */
const SPEAKER: Record<VoiceGender, number> = { m: 8, f: 2 };

function wav(pcm: Int16Array, rate: number) {
  const body = Buffer.from(pcm.buffer, pcm.byteOffset, pcm.byteLength);
  const h = Buffer.alloc(44);
  h.write("RIFF", 0);
  h.writeUInt32LE(36 + body.length, 4);
  h.write("WAVEfmt ", 8);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write("data", 36);
  h.writeUInt32LE(body.length, 40);
  return Buffer.concat([h, body]);
}

/** Одна фраза в WAV. Ответ звучит по предложениям: пока играет одно, готовится следующее. */
export async function speak(o: { text: string; lang: Lang; voice: VoiceGender; speed: number; quick?: boolean }, signal?: AbortSignal) {
  const key = JSON.stringify([o.text, o.lang, o.voice, o.speed]);
  const hit = S.cache.get(key);
  if (hit) return hit;
  await wakeVoice();
  const r = await send<{ pcm: Int16Array; sampleRate: number }>({ type: "tts", text: o.text, lang: o.lang, voice: o.voice, sid: SPEAKER[o.voice], speed: o.speed, steps: o.quick ? 5 : 8 }, 45000, signal);
  const out = wav(r.pcm, r.sampleRate);
  S.cache.set(key, out);
  if (S.cache.size > 48) S.cache.delete(S.cache.keys().next().value!);
  return out;
}

/** Для раздела Data Network. Не будит спящий процесс. */
export function checkVoice() {
  const s = voiceStatus();
  if (s.phase === "downloading") throw new Error(`Модели загружаются: ${Math.round(s.progress * 100)} %`);
  if (s.phase === "off" || s.phase === "error") throw new Error(s.error ?? "Недоступен");
  return s;
}
