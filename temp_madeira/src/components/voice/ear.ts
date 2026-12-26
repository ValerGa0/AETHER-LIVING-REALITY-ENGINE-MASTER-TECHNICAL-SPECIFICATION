import { LANGS, type Lang } from "@/lib/voice/lang";
import { rms, spectrum } from "./player";

export type EarProblem = "denied" | "policy" | "missing" | "busy" | "insecure" | "network" | "failed";
export class EarError extends Error {
  constructor(readonly kind: EarProblem) {
    super(kind);
  }
}
export interface EarHooks {
  /** Похоже, человек заговорил. */
  onStart(): void;
  /** Это точно речь, а не щелчок. */
  onReal(): void;
  onMisfire(): void;
  /** Реплика закончена: звук 16 кГц. */
  onAudio(pcm: Int16Array): void;
  /** Режим браузера: сразу текст. */
  onText(text: string): void;
  onInterim(text: string): void;
  onLost(kind: EarProblem | "lost"): void;
}
export interface Listener {
  /** Пока ИИ говорит, нужна более уверенная речь, чтобы не принять эхо за человека. */
  strict(on: boolean): void;
  /** Не слушать совсем (микрофон остаётся открытым). */
  deafen(on: boolean): void;
  level(): number;
  bands(out: Float32Array): void;
  close(): void;
}

interface Vad {
  start(): Promise<void>;
  pause(): Promise<void>;
  destroy(): Promise<void>;
  setOptions(o: Record<string, number>): void;
}
type VadLib = { MicVAD: { new: (o: Record<string, unknown>) => Promise<Vad> } };
type Recognition = {
  lang: string; continuous: boolean; interimResults: boolean;
  start(): void; stop(): void; abort(): void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  onspeechstart: (() => void) | null;
};
type SpeechWindow = Window & { vad?: VadLib; SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
const win = () => window as unknown as SpeechWindow;
export const browserCanHear = () => typeof window !== "undefined" && !!(win().SpeechRecognition ?? win().webkitSpeechRecognition);

const scripts = new Map<string, Promise<void>>();
function script(src: string) {
  let job = scripts.get(src);
  if (!job) {
    job = new Promise<void>((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = () => resolve();
      s.onerror = () => {
        scripts.delete(src);
        reject(new EarError("network"));
      };
      document.head.append(s);
    });
    scripts.set(src, job);
  }
  return job;
}

function problemOf(e: unknown): EarProblem {
  const name = (e as { name?: string })?.name ?? "";
  if (name === "NotAllowedError" || name === "SecurityError") return blockedByFrame() ? "policy" : "denied";
  if (name === "NotFoundError" || name === "OverconstrainedError") return "missing";
  if (name === "NotReadableError" || name === "AbortError") return "busy";
  return "failed";
}
/** Страница может быть открыта внутри чужой рамки без права на микрофон. */
function blockedByFrame() {
  const d = document as Document & { featurePolicy?: { allowsFeature(f: string): boolean }; permissionsPolicy?: { allowsFeature(f: string): boolean } };
  const policy = d.permissionsPolicy ?? d.featurePolicy;
  return policy ? !policy.allowsFeature("microphone") : false;
}

const NORMAL = { positiveSpeechThreshold: 0.5, negativeSpeechThreshold: 0.35, redemptionMs: 750, preSpeechPadMs: 480, minSpeechMs: 224 };
const STRICT = { positiveSpeechThreshold: 0.8, negativeSpeechThreshold: 0.5, redemptionMs: 750, preSpeechPadMs: 480, minSpeechMs: 352 };

/** Микрофон с нейросетевым определением речи (Silero VAD). Всё до конца реплики считается на устройстве. */
export async function openMicrophone(ctx: AudioContext, hooks: EarHooks): Promise<Listener> {
  if (!window.isSecureContext) throw new EarError("insecure");
  if (!navigator.mediaDevices?.getUserMedia) throw new EarError("missing");
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
  } catch (e) {
    throw new EarError(problemOf(e));
  }
  const release = () => stream.getTracks().forEach((t) => t.stop());
  let vad: Vad;
  try {
    await script("/voice/ort.wasm.min.js");
    await script("/voice/vad.min.js");
    vad = await win().vad!.MicVAD.new({
      model: "v6",
      audioContext: ctx,
      startOnLoad: false,
      baseAssetPath: "/voice/",
      onnxWASMBasePath: "/voice/",
      processorType: "auto",
      ortConfig: (ort: { env: { logLevel: string; wasm: { numThreads: number } } }) => {
        ort.env.logLevel = "error";
        ort.env.wasm.numThreads = 1;
      },
      getStream: async () => stream,
      pauseStream: async () => {},
      resumeStream: async () => stream,
      ...NORMAL,
      onSpeechStart: () => hooks.onStart(),
      onSpeechRealStart: () => hooks.onReal(),
      onVADMisfire: () => hooks.onMisfire(),
      onSpeechEnd: (audio: Float32Array) => {
        const cut = audio.length > 16000 * 29 ? audio.subarray(audio.length - 16000 * 29) : audio;
        hooks.onAudio(Int16Array.from(cut, (v) => Math.max(-32768, Math.min(32767, Math.round(v * 32767)))));
      },
    });
    await vad.start();
  } catch (e) {
    release();
    throw e instanceof EarError ? e : new EarError("failed");
  }

  const source = ctx.createMediaStreamSource(stream);
  const meter = ctx.createAnalyser();
  meter.fftSize = 1024;
  meter.smoothingTimeConstant = 0.6;
  source.connect(meter);
  const wave = new Float32Array(meter.fftSize);
  const freq = new Uint8Array(meter.frequencyBinCount);
  let closed = false;
  let deaf = false;
  stream.getAudioTracks()[0]?.addEventListener("ended", () => !closed && hooks.onLost("lost"));

  return {
    strict: (on) => vad.setOptions(on ? STRICT : NORMAL),
    deafen(on) {
      if (on === deaf || closed) return;
      deaf = on;
      void (on ? vad.pause() : vad.start());
    },
    level: () => (deaf ? 0 : Math.min(1, rms(meter, wave) * 1.6)),
    bands: (out) => spectrum(meter, freq, ctx.sampleRate, out),
    close() {
      closed = true;
      source.disconnect();
      void vad.destroy().catch(() => {});
      release();
    },
  };
}

/** Запасной слух: встроенное распознавание браузера. Язык нужно знать заранее, собственный голос оно не отличает. */
export async function openBrowserEar(lang: Lang, hooks: EarHooks): Promise<Listener> {
  const Rec = win().SpeechRecognition ?? win().webkitSpeechRecognition;
  if (!Rec) throw new EarError("missing");
  if (blockedByFrame()) throw new EarError("policy");
  const r = new Rec();
  r.lang = LANGS.find((l) => l.id === lang)!.bcp47;
  r.continuous = true;
  r.interimResults = true;
  let closed = false;
  let deaf = false;
  let talking = false;
  let energy = 0;
  const begin = () => {
    if (!talking) {
      talking = true;
      hooks.onStart();
      hooks.onReal();
    }
    energy = 1;
  };
  r.onspeechstart = begin;
  r.onresult = (e) => {
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const res = e.results[i];
      begin();
      if (!res.isFinal) hooks.onInterim(res[0].transcript);
      else {
        talking = false;
        hooks.onText(res[0].transcript.trim());
      }
    }
  };
  r.onerror = (e) => {
    const kind = ({ "not-allowed": "denied", "service-not-allowed": "denied", "audio-capture": "missing", network: "network" } as Record<string, EarProblem>)[e.error];
    if (kind && !closed) {
      closed = true;
      hooks.onLost(kind);
    }
  };
  r.onend = () => {
    if (talking) {
      talking = false;
      hooks.onMisfire();
    }
    if (!closed && !deaf) setTimeout(() => !closed && !deaf && safe(() => r.start()), 250);
  };
  const safe = (f: () => void) => {
    try {
      f();
    } catch {}
  };
  safe(() => r.start());
  const deafen = (on: boolean) => {
    if (on === deaf || closed) return;
    deaf = on;
    safe(() => (on ? r.abort() : r.start()));
  };
  return {
    strict: deafen,
    deafen,
    level: () => (energy *= 0.95),
    bands: (out) => out.fill(energy * 0.5),
    close() {
      closed = true;
      safe(() => r.abort());
    },
  };
}
