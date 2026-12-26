import type { Tri } from "@/lib/ai/phrases";
import { parseCommand, type VoiceCommand, type WorldCommand } from "@/lib/voice/commands";
import { detectLang, isLang, type Lang, type LangMode, type VoiceGender } from "@/lib/voice/lang";
import { browserCanHear, EarError, openBrowserEar, openMicrophone, type EarHooks, type Listener } from "./ear";
import { browserCanSpeak, Player, type Line } from "./player";
import { confirmation, SAY, STEPS, type Phase, type ProblemKind } from "./strings";

export interface VoicePrefs {
  mode: LangMode;
  gender: VoiceGender;
  speed: number;
  volume: number;
  /** Можно ли перебивать голосом. */
  barge: boolean;
  /** Отвечать, только когда обращаются по имени. */
  byName: boolean;
}
export interface EngineView {
  phase: "off" | "waiting" | "downloading" | "asleep" | "loading" | "ready" | "error";
  progress: number;
  error: string | null;
}
export interface VoiceView {
  active: boolean;
  phase: Phase;
  mic: boolean;
  lang: Lang;
  prefs: VoicePrefs;
  /** Последние слова человека. */
  heard: string | null;
  /** Фраза, которая звучит сейчас. */
  line: Line | null;
  step: string | null;
  problem: ProblemKind | null;
  engine: EngineView | null;
  source: "server" | "browser" | null;
}
export interface AskResult {
  ok: boolean;
  aborted?: boolean;
}
/** Мир, в котором живёт голос: диалог, карта, слои. */
export interface World {
  ask(text: string, o: { lang: Lang; gender: VoiceGender; merge: boolean; signal: AbortSignal; onStep(id: string, label: string): void; onPart(p: { text: string; speak: boolean; lang: Lang }): void }): Promise<AskResult>;
  command(c: WorldCommand): Promise<boolean>;
  lastAnswer(): { text: string; lang: Lang } | null;
}

const PREFS: VoicePrefs = { mode: "auto", gender: "m", speed: 1, volume: 1, barge: true, byName: false };
const NAME = /^[\s,.!?]*(?:(?:эй|привет|окей|ок|ну|слушай|hey|ok|okay|hello|hi|olá)[\s,]+)?(?:мадейр\p{L}*|мадеир\p{L}*|мадер\p{L}*|madeira|madera)(?!\p{L})/iu;
/** Фраза оборвана на полуслове: человек, скорее всего, ещё думает. */
const DANGLING = /(?:^|\s)(?:и|а|но|или|что|где|как|в|на|с|о|об|про|для|чтобы|если|мне|and|or|but|the|of|in|on|to|with|if|about|e|ou|mas|que|de|do|da|em|no|na|com|sobre)[\s,.…-]*$/iu;
const words = (s: string) => new Set(s.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? []);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const SILENCE_MS = 5 * 60 * 1000;

/**
 * Разговор с MADEIRA AI: слушает, понимает, исследует, отвечает вслух и уступает, когда его перебивают.
 * Не зависит от React: интерфейс подписывается на изменения состояния.
 */
export class VoiceSession {
  private view: VoiceView = { active: false, phase: "off", mic: false, lang: "ru", prefs: PREFS, heard: null, line: null, step: null, problem: null, engine: null, source: null };
  private listeners = new Set<() => void>();
  private ctx: AudioContext | null = null;
  private player: Player | null = null;
  private ear: Listener | null = null;
  private ctl: AbortController | null = null;
  /** Вопрос, на который ещё не прозвучало ни слова: новая реплика его дополняет. */
  private open: string | null = null;
  private done = true;
  private dangling = "";
  private danglingTimer?: ReturnType<typeof setTimeout>;
  private filler?: ReturnType<typeof setTimeout>;
  private silence?: ReturnType<typeof setTimeout>;
  private engineTimer?: ReturnType<typeof setTimeout>;
  private attentiveUntil = 0;
  private lastLine = "";
  private greeted = false;
  private frame = { at: 0, out: 0, mic: 0, bands: new Float32Array(10) };

  private world: World = { ask: async () => ({ ok: false }), command: async () => false, lastAnswer: () => null };

  connect(world: World) {
    this.world = world;
  }

  subscribe = (f: () => void) => {
    this.listeners.add(f);
    return () => {
      this.listeners.delete(f);
    };
  };
  get = () => this.view;
  private set(patch: Partial<VoiceView>) {
    this.view = { ...this.view, ...patch };
    this.listeners.forEach((f) => f());
  }

  /** Громкость и спектр для анимации, не чаще одного замера на кадр. */
  sound() {
    const now = performance.now();
    if (now - this.frame.at > 7) {
      const speaking = this.view.phase === "speaking";
      this.frame.at = now;
      this.frame.out = speaking ? (this.player?.level() ?? 0) : 0;
      this.frame.mic = this.ear?.level() ?? 0;
      if (speaking) this.player?.bands(this.frame.bands);
      else if (this.ear) this.ear.bands(this.frame.bands);
      else this.frame.bands.fill(0);
    }
    return this.frame;
  }
  progress = () => this.player?.progress() ?? 0;

  // ---------- настройки и движок ----------

  init() {
    try {
      const saved = JSON.parse(localStorage.getItem("madeira-voice") ?? "{}") as Partial<VoicePrefs>;
      const prefs = { ...PREFS, ...saved };
      const nav = navigator.language.slice(0, 2);
      this.set({ prefs, lang: prefs.mode !== "auto" ? prefs.mode : isLang(nav) ? nav : "ru" });
      this.greeted = localStorage.getItem("madeira-voice-met") === "1";
    } catch {}
    void this.checkEngine(true);
  }
  setPrefs(patch: Partial<VoicePrefs>) {
    const prefs = { ...this.view.prefs, ...patch };
    this.set({ prefs, ...(patch.mode && patch.mode !== "auto" ? { lang: patch.mode } : {}) });
    if (patch.volume != null) this.player?.duck(false);
    try {
      localStorage.setItem("madeira-voice", JSON.stringify(prefs));
    } catch {}
    // Встроенное распознавание браузера слушает только один язык, его нужно перезапустить.
    if (patch.mode && this.view.source === "browser" && this.view.mic) void this.setMic(false).then(() => this.setMic(true));
  }

  private async checkEngine(wake = false) {
    clearTimeout(this.engineTimer);
    try {
      const res = await fetch(`/api/voice${wake ? "?wake=1" : ""}`);
      if (!res.ok) throw new Error();
      this.set({ engine: (await res.json()) as EngineView });
    } catch {
      this.set({ engine: null });
    }
    const p = this.view.engine?.phase;
    if (p === "downloading" || p === "loading" || p === "waiting") this.engineTimer = setTimeout(() => void this.checkEngine(), p === "downloading" ? 3000 : 900);
    // Модели докачались посреди разговора: переходим на свой голос и слух.
    if (p === "ready" && this.view.active && this.view.source === "browser" && this.view.phase === "listening") {
      this.set({ source: "server" });
      if (this.view.mic) void this.setMic(false).then(() => this.setMic(true));
    }
    return this.view.engine;
  }
  private async pickEngine(): Promise<VoiceView["source"]> {
    const native = browserCanHear() && browserCanSpeak();
    for (let i = 0; i < 300; i++) {
      const e = await this.checkEngine(true);
      if (e?.phase === "ready") return "server";
      if (native && (!e || ["downloading", "off", "error"].includes(e.phase))) return "browser";
      if (!e || e.phase === "off" || e.phase === "error") return null;
      await sleep(600);
      if (!this.view.active) return null;
    }
    return null;
  }

  // ---------- начало и конец разговора ----------

  private audio() {
    // Создаётся внутри нажатия, иначе браузер оставит звук выключенным.
    if (!this.ctx) {
      const nav = navigator as Navigator & { audioSession?: { type: string } };
      if (nav.audioSession) nav.audioSession.type = "play-and-record";
      this.ctx = new AudioContext({ latencyHint: "interactive" });
      this.player = new Player(
        this.ctx,
        {
          onLine: (line) => {
            clearTimeout(this.filler);
            this.lastLine = `${this.lastLine.slice(-200)} ${line.text}`;
            if (!line.aside) this.open = null;
            if (this.ear) {
              if (this.view.prefs.barge) this.ear.strict(true);
              else this.ear.deafen(true);
            }
            this.set({ phase: "speaking", line });
          },
          onDrained: () => this.settle(),
          onTrouble: (e) => console.warn("[voice]", e.message),
        },
        () => ({ ...this.view.prefs, engine: this.view.source === "browser" ? "browser" : "server" }),
      );
    }
    void this.ctx.resume();
    return this.ctx;
  }

  /** Вызывать только из обработчика нажатия. question: сразу задать вопрос вместо приветствия. */
  async start(question?: { text: string; lang: Lang }) {
    this.audio();
    if (this.view.active) {
      if (question) void this.submit(question.text, question.lang);
      return;
    }
    this.set({ active: true, phase: "starting", problem: null, heard: null, line: null, step: null });
    const source = await this.pickEngine();
    if (!this.view.active) return;
    if (!source) {
      this.set({ problem: "engine", phase: "listening" });
      if (question) void this.submit(question.text, question.lang);
      return;
    }
    this.set({ source });
    await this.setMic(true);
    if (!this.view.active) return;
    if (question) void this.submit(question.text, question.lang);
    else this.tell(this.greeted ? SAY.again : SAY.first);
    this.greeted = true;
    try {
      localStorage.setItem("madeira-voice-met", "1");
    } catch {}
  }

  stop() {
    [this.filler, this.silence, this.danglingTimer].forEach(clearTimeout);
    this.ctl?.abort();
    this.ctl = null;
    this.open = null;
    this.done = true;
    this.dangling = "";
    this.player?.clear();
    this.ear?.close();
    this.ear = null;
    this.set({ active: false, phase: "off", mic: false, heard: null, line: null, step: null, problem: null });
  }

  async setMic(on: boolean, why: ProblemKind | null = null) {
    if (!on) {
      this.ear?.close();
      this.ear = null;
      this.set({ mic: false, problem: why, ...(this.view.phase === "hearing" ? { phase: "listening" as const } : {}) });
      return;
    }
    if (this.ear) return;
    try {
      const ctx = this.audio();
      const ear = this.view.source === "browser" ? await openBrowserEar(this.view.lang, this.hooks) : await openMicrophone(ctx, this.hooks);
      if (!this.view.active || this.ear) return ear.close();
      this.ear = ear;
      this.set({ mic: true, problem: null });
      this.touch();
      if (this.view.phase === "speaking") ear.strict(true);
    } catch (e) {
      this.set({ mic: false, problem: e instanceof EarError ? e.kind : "failed" });
    }
  }

  /** Долгая тишина: микрофон не должен оставаться включённым без дела. */
  private touch() {
    clearTimeout(this.silence);
    this.silence = setTimeout(() => {
      if (this.view.mic) void this.setMic(false, "silence");
    }, SILENCE_MS);
  }

  // ---------- слух ----------

  private hooks: EarHooks = {
    onStart: () => {
      this.touch();
      if (this.view.phase === "speaking") this.player?.duck(true);
      else if (this.view.phase === "listening") this.set({ phase: "hearing", line: null });
    },
    onReal: () => {
      // Человек перебил или дополняет вопрос: замолкаем сразу, а решаем, что дальше, когда поймём слова.
      this.player?.pause();
      this.set({ phase: "hearing", line: null });
    },
    onMisfire: () => {
      if (this.view.phase === "speaking") this.player?.duck(false);
      else if (this.view.phase === "hearing") this.carryOn();
    },
    onAudio: (pcm) => void this.recognize(pcm),
    onText: (text) => void this.heard(text, detectLang(text, this.view.lang)),
    onInterim: (text) => this.set({ heard: text }),
    onLost: (kind) => {
      this.ear = null;
      this.set({ mic: false, problem: kind });
    },
  };

  /** Ложная тревога: продолжаем с того места, где остановились. */
  private carryOn() {
    const more = !!this.player && !this.player.idle;
    this.player?.resume();
    if (!more) this.settle();
  }

  private async recognize(pcm: Int16Array) {
    this.set({ phase: "recognizing" });
    try {
      const hint = this.view.prefs.mode === "auto" ? this.view.lang : this.view.prefs.mode;
      const res = await fetch(`/api/voice/transcribe?lang=${hint}`, { method: "POST", headers: { "content-type": "application/octet-stream" }, body: pcm as Int16Array<ArrayBuffer> });
      const r = (await res.json()) as { text?: string; lang?: Lang; error?: string };
      if (!res.ok) throw new Error(r.error ?? "stt");
      if (this.view.problem === "network") this.set({ problem: null });
      if (!r.text) return this.carryOn();
      await this.heard(r.text, r.lang ?? hint);
    } catch {
      this.set({ problem: "network" });
      this.carryOn();
    }
  }

  private async heard(raw: string, detected: Lang) {
    if (!this.view.active) return;
    // Собственный голос из динамиков: слова совпадают с тем, что только что звучало.
    const mine = words(this.lastLine);
    const theirs = [...words(raw)];
    if (this.player && !this.player.idle && theirs.length >= 2 && theirs.filter((w) => mine.has(w)).length / theirs.length >= 0.65) {
      this.set({ problem: "echo", prefs: { ...this.view.prefs, barge: false } });
      return this.carryOn();
    }

    const lang = this.view.prefs.mode === "auto" ? detected : this.view.prefs.mode;
    const name = NAME.exec(raw);
    const after = name ? raw.slice(name[0].length) : raw;
    let text = name && (/^\s*[,.!?:;—–-]/.test(after) || !after.trim()) ? after.replace(/^[\s,.!?:;—–-]+/, "") : raw.trim();
    if (this.view.prefs.byName && !name && Date.now() > this.attentiveUntil) return this.carryOn();
    if (!text) {
      this.cancel();
      this.set({ lang, heard: raw });
      return this.tell(SAY.again);
    }

    const command = parseCommand(text);
    if (command) return this.obey(command, lang, raw);

    clearTimeout(this.danglingTimer);
    if (this.dangling) text = `${this.dangling} ${text}`;
    this.dangling = "";
    if (DANGLING.test(text) && text.split(/\s+/).length > 1) {
      this.dangling = text.replace(/[\s,.…-]+$/, "");
      this.cancel();
      this.set({ phase: "listening", heard: `${this.dangling}…`, lang });
      this.danglingTimer = setTimeout(() => {
        const q = this.dangling;
        this.dangling = "";
        if (q && this.view.phase === "listening") void this.submit(q, lang);
      }, 2400);
      return;
    }
    await this.submit(text, lang);
  }

  // ---------- команды ----------

  private async obey(c: VoiceCommand, lang: Lang, raw: string) {
    this.cancel();
    this.set({ lang, heard: raw, line: null, step: null });
    const { prefs } = this.view;
    switch (c.do) {
      case "stop":
        return this.settle();
      case "mute":
        this.tell(SAY.muted);
        return this.setMic(false);
      case "end":
        this.tell(SAY.bye);
        await sleep(400);
        for (let i = 0; i < 60 && this.player && !this.player.idle; i++) await sleep(100);
        return this.stop();
      case "repeat": {
        const last = this.world.lastAnswer();
        return last ? this.say(last.text, last.lang) : this.tell(SAY.nothing);
      }
      case "lang":
        this.setPrefs({ mode: c.lang });
        return this.tell(SAY.lang);
      case "louder":
      case "quieter":
        this.setPrefs({ volume: Math.min(1.6, Math.max(0.2, prefs.volume * (c.do === "louder" ? 1.35 : 0.7))) });
        return this.tell(confirmation(c));
      case "faster":
      case "slower":
        this.setPrefs({ speed: Math.min(1.4, Math.max(0.75, prefs.speed + (c.do === "faster" ? 0.12 : -0.12))) });
        return this.tell(confirmation(c));
      default:
        this.tell((await this.world.command(c)) ? confirmation(c) : SAY.failed);
    }
  }

  // ---------- ответ ----------

  /** Написанный вопрос: ответ прозвучит вслух. */
  type(text: string) {
    this.audio();
    const lang = this.view.prefs.mode === "auto" ? detectLang(text, this.view.lang) : this.view.prefs.mode;
    void this.submit(text, lang);
  }

  private async submit(text: string, lang: Lang) {
    const merge = !this.done && !!this.open;
    const question = merge ? `${this.open} ${text}` : text;
    this.cancel();
    const ctl = (this.ctl = new AbortController());
    this.open = question;
    this.done = false;
    this.touch();
    this.set({ phase: "researching", heard: question, lang, line: null, step: null });
    // Молчание дольше двух секунд тревожит, поэтому говорим, чем заняты. Это правда: в этот момент идёт сбор данных.
    this.filler = setTimeout(() => {
      if (this.ctl === ctl && this.player?.idle) this.player.say((this.view.phase === "thinking" ? SAY.think : SAY.look)[lang], lang, true);
    }, 2300);
    const r = await this.world.ask(question, {
      lang,
      gender: this.view.prefs.gender,
      merge,
      signal: ctl.signal,
      onStep: (id, label) => {
        if (this.ctl !== ctl) return;
        const step = id === "wait" ? label : (STEPS[id]?.[lang] ?? label);
        const quiet = this.view.phase !== "speaking" && this.view.phase !== "hearing" && this.view.phase !== "recognizing";
        this.set({ step, ...(quiet ? { phase: id === "model" || id === "wait" ? ("thinking" as const) : ("researching" as const) } : {}) });
      },
      onPart: (p) => {
        if (this.ctl !== ctl) return;
        clearTimeout(this.filler);
        if (p.speak) this.player?.say(p.text, p.lang);
      },
    });
    if (this.ctl !== ctl) return;
    clearTimeout(this.filler);
    this.done = true;
    if (!r.ok && !r.aborted) {
      this.set({ problem: "network" });
      this.tell(SAY.offline);
    } else if (this.player?.idle) this.settle();
  }

  /** Прекратить текущий ответ. */
  private cancel() {
    clearTimeout(this.filler);
    this.ctl?.abort();
    this.ctl = null;
    this.done = true;
    this.open = null;
    this.player?.clear();
  }
  /** Нажатие на остров или Esc: замолчать и слушать дальше. */
  interrupt() {
    this.cancel();
    this.set({ line: null, step: null });
    this.settle();
  }

  private tell(t: Tri) {
    this.done = true;
    this.player?.say(t[this.view.lang], this.view.lang, true);
  }
  /** Произнести готовый текст: повтор ответа из истории. Работает и без разговора. */
  async say(text: string, lang: Lang) {
    this.audio();
    this.cancel();
    if (!this.view.source) this.set({ source: this.view.engine?.phase === "off" || this.view.engine?.phase === "error" ? "browser" : "server" });
    this.player?.say(text, lang);
  }

  private settle() {
    if (this.player && !this.player.idle) return;
    this.attentiveUntil = Date.now() + 12000;
    if (this.ear) {
      this.ear.strict(false);
      this.ear.deafen(false);
    }
    if (!this.done) this.set({ phase: "thinking", line: null });
    else this.set({ phase: this.view.active ? "listening" : "off", line: null, step: null });
  }
}
