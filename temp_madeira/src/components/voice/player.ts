import { LANGS, sentences, type Lang, type VoiceGender } from "@/lib/voice/lang";
import { toSpeech } from "@/lib/voice/speech-text";

export interface Line {
  id: number;
  text: string;
  lang: Lang;
  /** Служебная реплика («Секунду, смотрю измерения»), а не часть ответа. */
  aside: boolean;
}
interface Item extends Line {
  ctl: AbortController;
  audio?: Promise<AudioBuffer | null>;
}
export interface VoiceChoice {
  gender: VoiceGender;
  speed: number;
  volume: number;
  engine: "server" | "browser";
}
interface Hooks {
  onLine(line: Line): void;
  onDrained(): void;
  onTrouble(e: Error): void;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
export const browserCanSpeak = () => typeof window !== "undefined" && "speechSynthesis" in window;

/** Лучший голос браузера для языка. Для португальского только pt-PT. */
function browserVoice(lang: Lang) {
  const want = { ru: /^ru/i, pt: /^pt[-_]PT/i, en: /^en/i }[lang];
  const score = (v: SpeechSynthesisVoice) => (/natural|neural|premium|enhanced/i.test(v.name) ? 4 : 0) + (/google/i.test(v.name) ? 2 : 0);
  return speechSynthesis.getVoices().filter((v) => want.test(v.lang)).sort((a, b) => score(b) - score(a))[0] ?? null;
}

/**
 * Очередь речи. Ответ звучит по предложениям: пока играет одно, загружаются следующие.
 * Звук идёт через анализатор, поэтому образ ИИ движется от настоящей громкости голоса.
 */
export class Player {
  private queue: Item[] = [];
  private gain: GainNode;
  private meter: AnalyserNode;
  private wave: Float32Array<ArrayBuffer>;
  private freq: Uint8Array<ArrayBuffer>;
  private node: AudioBufferSourceNode | null = null;
  private now: { started: number; duration: number } | null = null;
  private running = false;
  private held = false;
  private quiet = false;
  private seq = 0;
  private pulse = 0;
  private spoken = 0;

  constructor(
    private ctx: AudioContext,
    private hooks: Hooks,
    private voice: () => VoiceChoice,
  ) {
    this.gain = ctx.createGain();
    this.meter = ctx.createAnalyser();
    this.meter.fftSize = 1024;
    this.meter.smoothingTimeConstant = 0.7;
    this.gain.connect(this.meter).connect(ctx.destination);
    this.wave = new Float32Array(this.meter.fftSize);
    this.freq = new Uint8Array(this.meter.frequencyBinCount);
  }

  get idle() {
    return !this.queue.length;
  }

  say(text: string, lang: Lang, aside = false) {
    const split = sentences((s) => {
      this.queue.push({ id: ++this.seq, text: s, lang, aside, ctl: new AbortController() });
      this.quiet = false;
    });
    split.push(text);
    split.end();
    void this.run();
  }

  /** Замолчать, но помнить, на чём остановились: вдруг это был кашель, а не вопрос. */
  pause() {
    this.held = true;
    this.hush();
  }
  resume() {
    this.held = false;
    if (this.queue.length) void this.run();
  }
  clear() {
    for (const i of this.queue) i.ctl.abort();
    this.queue = [];
    this.held = false;
    this.quiet = true;
    this.hush();
    this.duck(false);
  }
  private hush() {
    try {
      this.node?.stop();
    } catch {}
    if (browserCanSpeak()) speechSynthesis.cancel();
  }

  /** Приглушить, пока не ясно, заговорил ли человек. */
  duck(on: boolean) {
    this.gain.gain.setTargetAtTime(this.voice().volume * (on ? 0.22 : 1), this.ctx.currentTime, 0.04);
  }

  /** Реплика, которая звучит сейчас, и та, что была перед ней: по ним узнаём собственное эхо. */
  current(): Line | null {
    return this.queue[0] ?? null;
  }

  private load(item: Item, quick: boolean) {
    item.audio ??= (async () => {
      const v = this.voice();
      if (v.engine === "browser") return null;
      const body = JSON.stringify({ text: item.text, lang: item.lang, voice: v.gender, speed: v.speed, quick });
      for (let attempt = 0; ; attempt++) {
        const res = await fetch("/api/voice/speech", { method: "POST", headers: { "content-type": "application/json" }, body, signal: item.ctl.signal });
        if (res.ok) return this.ctx.decodeAudioData(await res.arrayBuffer());
        // Процесс речи мог уснуть или перезапускаться, даём ему одну попытку.
        if (res.status === 503 && attempt === 0) {
          await sleep(1500);
          continue;
        }
        throw new Error(((await res.json().catch(() => null)) as { error?: string } | null)?.error ?? `Голос: ошибка ${res.status}`);
      }
    })();
    item.audio.catch(() => {});
  }

  private async run() {
    if (this.running || this.held) return;
    this.running = true;
    let first = true;
    while (this.queue.length && !this.held) {
      const item = this.queue[0];
      this.queue.slice(0, 3).forEach((i, n) => this.load(i, first && n === 0));
      let audio: AudioBuffer | null = null;
      let native = this.voice().engine === "browser";
      try {
        audio = await item.audio!;
      } catch (e) {
        if (this.queue[0] !== item) continue;
        native = browserCanSpeak() && !!browserVoice(item.lang);
        this.hooks.onTrouble(e as Error);
      }
      if (this.queue[0] !== item) continue;
      if (this.held) break;
      first = false;
      if (audio) await this.play(item, audio);
      else if (native) await this.utter(item);
      else {
        // Голоса нет, но текст ответа человек всё равно прочтёт.
        this.hooks.onLine(item);
        await sleep(Math.min(6000, 900 + item.text.length * 55));
      }
      this.now = null;
      if (this.queue[0] === item && !this.held) {
        this.queue.shift();
        await sleep(item.aside ? 60 : 140);
      }
    }
    this.running = false;
    if (!this.queue.length && !this.quiet) this.hooks.onDrained();
    else if (this.queue.length && !this.held) void this.run();
  }

  private async play(item: Item, audio: AudioBuffer) {
    if (this.ctx.state !== "running") await this.ctx.resume();
    this.duck(false);
    const node = this.ctx.createBufferSource();
    node.buffer = audio;
    node.connect(this.gain);
    this.node = node;
    this.now = { started: this.ctx.currentTime, duration: audio.duration };
    this.hooks.onLine(item);
    await new Promise<void>((done) => {
      node.onended = () => done();
      node.start();
    });
    this.node = null;
  }

  private utter(item: Item) {
    const v = this.voice();
    const text = toSpeech(item.text, item.lang);
    const u = new SpeechSynthesisUtterance(text);
    u.lang = LANGS.find((l) => l.id === item.lang)!.bcp47;
    u.voice = browserVoice(item.lang);
    u.rate = v.speed;
    u.volume = Math.min(1, v.volume);
    this.spoken = 0;
    return new Promise<void>((done) => {
      u.onstart = () => this.hooks.onLine(item);
      // Громкость браузерного голоса недоступна, поэтому образ движется по словам.
      u.onboundary = (e) => {
        this.pulse = 1;
        this.spoken = e.charIndex / text.length;
      };
      u.onend = () => done();
      u.onerror = () => done();
      speechSynthesis.speak(u);
    });
  }

  /** Доля произнесённой реплики, 0..1. */
  progress() {
    return this.now ? Math.min(1, (this.ctx.currentTime - this.now.started) / this.now.duration) : this.spoken;
  }

  level() {
    if (!this.now) {
      this.pulse *= 0.93;
      return this.pulse > 0.02 ? this.pulse * 0.7 : 0;
    }
    return rms(this.meter, this.wave);
  }
  bands(out: Float32Array) {
    if (this.now) spectrum(this.meter, this.freq, this.ctx.sampleRate, out);
    else out.fill(this.pulse * 0.5);
  }
}

export function rms(meter: AnalyserNode, buf: Float32Array<ArrayBuffer>) {
  meter.getFloatTimeDomainData(buf);
  let s = 0;
  for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
  return Math.min(1, Math.sqrt(s / buf.length) * 4);
}
/** Энергия голоса по полосам от низких к высоким. */
export function spectrum(meter: AnalyserNode, buf: Uint8Array<ArrayBuffer>, rate: number, out: Float32Array) {
  meter.getByteFrequencyData(buf);
  const hz = rate / meter.fftSize;
  for (let b = 0; b < out.length; b++) {
    const lo = Math.floor((110 * 48 ** (b / out.length)) / hz);
    const hi = Math.max(lo + 1, Math.floor((110 * 48 ** ((b + 1) / out.length)) / hz));
    let m = 0;
    for (let i = lo; i < hi && i < buf.length; i++) m = Math.max(m, buf[i]);
    out[b] = m / 255;
  }
}
