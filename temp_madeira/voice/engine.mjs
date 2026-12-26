// Отдельный процесс речи. Тяжёлые модели живут здесь: сбой или нехватка памяти не роняют веб-сервер.
// Запускает и перезапускает его src/lib/voice/server.ts.
import { readdirSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const sherpa = createRequire(import.meta.url)("sherpa-onnx-node");
const { VOICE_DIR, STT_DIR, TTS_DIR, PT_M_DIR, PT_F_DIR } = process.env;
const numThreads = Number(process.env.VOICE_THREADS) || 4;
const file = (dir, name) => path.join(VOICE_DIR, dir, name);
let stt;
let multi;
const pt = new Map();

function load() {
  multi = new sherpa.OfflineTts({
    model: {
      supertonic: {
        durationPredictor: file(TTS_DIR, "duration_predictor.int8.onnx"),
        textEncoder: file(TTS_DIR, "text_encoder.int8.onnx"),
        vectorEstimator: file(TTS_DIR, "vector_estimator.int8.onnx"),
        vocoder: file(TTS_DIR, "vocoder.int8.onnx"),
        ttsJson: file(TTS_DIR, "tts.json"),
        unicodeIndexer: file(TTS_DIR, "unicode_indexer.bin"),
        voiceStyle: file(TTS_DIR, "voice.bin"),
      },
      numThreads,
      provider: "cpu",
    },
    maxNumSentences: 1,
  });
  stt = new sherpa.OfflineRecognizer({
    featConfig: { sampleRate: 16000, featureDim: 80 },
    modelConfig: {
      transducer: { encoder: file(STT_DIR, "encoder.int8.onnx"), decoder: file(STT_DIR, "decoder.int8.onnx"), joiner: file(STT_DIR, "joiner.int8.onnx") },
      tokens: file(STT_DIR, "tokens.txt"),
      numThreads,
      provider: "cpu",
      modelType: "nemo_transducer",
    },
  });
  // Первый прогон всегда медленный, делаем его заранее.
  synthesize({ text: "Готов.", lang: "ru", sid: 8, speed: 1, steps: 2 });
  recognize({ samples: new Int16Array(16000) });
  return { rssMb: Math.round(process.memoryUsage().rss / 1e6) };
}

/** Португальский голос загружается при первом обращении: в русском разговоре он не нужен. */
function portuguese(voice) {
  const dir = voice === "f" ? PT_F_DIR : PT_M_DIR;
  if (!pt.has(dir)) {
    const onnx = readdirSync(path.join(VOICE_DIR, dir)).find((f) => f.endsWith(".onnx"));
    pt.set(
      dir,
      new sherpa.OfflineTts({
        model: { vits: { model: file(dir, onnx), tokens: file(dir, "tokens.txt"), dataDir: file(dir, "espeak-ng-data") }, numThreads: Math.min(2, numThreads), provider: "cpu" },
        maxNumSentences: 1,
      }),
    );
  }
  return pt.get(dir);
}

function recognize({ samples }) {
  const floats = Float32Array.from(samples, (v) => v / 32768);
  const stream = stt.createStream();
  stream.acceptWaveform({ samples: floats, sampleRate: 16000 });
  stt.decode(stream);
  return { text: stt.getResult(stream).text.trim() };
}

function synthesize({ text, lang, voice, sid, speed, steps }) {
  const audio =
    lang === "pt"
      ? portuguese(voice).generate({ text, sid: 0, speed: speed * 0.9, enableExternalBuffer: false })
      : multi.generate({ text, enableExternalBuffer: false, generationConfig: new sherpa.GenerationConfig({ sid, speed: speed * 1.05, numSteps: steps, extra: { lang } }) });
  return { pcm: finish(audio.samples, audio.sampleRate), sampleRate: audio.sampleRate };
}

/** Обрезает тишину по краям и выравнивает громкость, чтобы разные голоса звучали одинаково громко. */
function finish(x, rate) {
  let a = 0;
  let b = x.length;
  while (a < b && Math.abs(x[a]) < 0.004) a++;
  while (b > a && Math.abs(x[b - 1]) < 0.004) b--;
  a = Math.max(0, a - Math.round(rate * 0.03));
  b = Math.min(x.length, b + Math.round(rate * 0.08));
  let sum = 0;
  let peak = 1e-6;
  for (let i = a; i < b; i++) {
    sum += x[i] * x[i];
    peak = Math.max(peak, Math.abs(x[i]));
  }
  const gain = Math.min(0.11 / Math.sqrt(sum / Math.max(1, b - a) + 1e-9), 0.95 / peak);
  const out = new Int16Array(b - a);
  for (let i = a; i < b; i++) out[i - a] = Math.max(-32768, Math.min(32767, Math.round(x[i] * gain * 32767)));
  return out;
}

const run = { load, stt: recognize, tts: synthesize };
const queue = [];
let busy = false;

function pump() {
  if (busy) return;
  const job = queue.shift();
  if (!job) return;
  busy = true;
  const started = performance.now();
  try {
    process.send({ id: job.id, ok: true, ...run[job.type](job), ms: Math.round(performance.now() - started) });
  } catch (e) {
    process.send({ id: job.id, ok: false, error: String(e?.message ?? e) });
  }
  busy = false;
  // Через цикл событий: между задачами успеваем прочитать отмену и новую речь.
  setImmediate(pump);
}

process.on("message", (m) => {
  if (m.type === "cancel") {
    const i = queue.findIndex((j) => j.id === m.id);
    if (i >= 0) queue.splice(i, 1);
    return;
  }
  // Распознавание важнее синтеза: человек ждёт, что его услышат.
  if (m.type === "stt") queue.unshift(m);
  else queue.push(m);
  setImmediate(pump);
});
process.on("disconnect", () => process.exit(0));
