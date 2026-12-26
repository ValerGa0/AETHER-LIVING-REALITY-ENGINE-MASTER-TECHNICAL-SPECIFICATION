"use client";

import { useEffect, useRef } from "react";
import data from "./isolines.json";
import type { VoiceSession } from "./session";

/**
 * Образ MADEIRA AI: сам остров. Это настоящие горизонтали Мадейры из высотной модели (scripts/isolines.mjs).
 * Ожидание: остров дышит. Слух: волны вашего голоса идут к берегу. Анализ: по склонам поднимается линия поиска.
 * Размышление: по горизонталям бежит течение. Речь: горы растут с громкостью, волны расходятся от берега.
 */
const FOAM = [167, 239, 226];
const STONE = [241, 232, 218];
const EMBER = [236, 146, 90];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix3 = (a: number[], b: number[], t: number) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const HISTORY = 96;

export function Presence({ session, className }: { session: VoiceSession; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const c = cv.getContext("2d")!;
    const rings = data.rings.map((r) => {
      const path = new Path2D();
      for (let i = 0; i < r.p.length; i += 2) path.lineTo(r.p[i] - data.w / 2, r.p[i + 1] - data.h / 2);
      path.closePath();
      const k = r.z / data.top;
      return { path, k, size: r.p.length, band: Math.min(9, Math.floor(k * 9.99)) };
    });
    const coast = rings.filter((r) => r.k < 0.01).sort((a, b) => b.size - a.size)[0];
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const w = { hear: 0, think: 0, scan: 0, speak: 0, mute: 0 };
    const out = new Float32Array(HISTORY);
    const mic = new Float32Array(HISTORY);
    let head = 0;
    let lift = 0.4;
    let level = 0;
    let voice = 0;
    let raf = 0;
    let last = performance.now();

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.06, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      const W = cv.clientWidth;
      const H = cv.clientHeight;
      if (!W || !H) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
        cv.width = Math.round(W * dpr);
        cv.height = Math.round(H * dpr);
      }
      const v = session.get();
      const s = session.sound();
      const to = (key: keyof typeof w, on: boolean) => (w[key] += ((on ? 1 : 0) - w[key]) * Math.min(1, dt * 6));
      to("hear", v.phase === "hearing");
      to("think", v.phase === "thinking" || v.phase === "recognizing" || v.phase === "starting");
      to("scan", v.phase === "researching");
      to("speak", v.phase === "speaking");
      to("mute", v.active && !v.mic && v.phase !== "speaking");
      level += (s.out - level) * Math.min(1, dt * (s.out > level ? 26 : 11));
      voice += (s.mic - voice) * Math.min(1, dt * 16);
      head = (head + 1) % HISTORY;
      out[head] = level;
      mic[head] = voice;

      const breath = calm ? 0 : Math.sin(t * 1.1) * 0.04;
      const goal = 0.44 + breath + w.hear * (0.1 + voice * 0.35) + w.think * 0.14 + w.scan * 0.24 + w.speak * (0.06 + level * 0.95) - w.mute * 0.26;
      lift += (goal - lift) * Math.min(1, dt * (w.speak > 0.5 ? 18 : 5));

      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      const scale = (W * 0.74) / data.w;
      const tilt = 0.62;
      const cx = W / 2;
      const cy = H * 0.7;
      const line = (path: Path2D, y: number, f: number, rgb: number[], a: number, width: number, fill = 0) => {
        c.save();
        c.translate(cx, y);
        c.scale(scale * f, scale * tilt * f);
        if (fill) {
          c.fillStyle = `rgba(6,33,46,${fill})`;
          c.fill(path);
        }
        c.lineWidth = width / (scale * f);
        c.strokeStyle = `rgba(${rgb[0] | 0},${rgb[1] | 0},${rgb[2] | 0},${a})`;
        c.stroke(path);
        c.restore();
      };

      // Волны несут настоящую громкость: ту, что звучала, когда они вышли от берега.
      if (!calm)
        for (let j = 13; j >= 1; j--) {
          const f = 1 + j * 0.034;
          const fade = 1 - j / 14;
          const said = out[(head - j * 5 + HISTORY * 2) % HISTORY] * w.speak;
          const heard = mic[(head - (14 - j) * 4 + HISTORY * 2) % HISTORY] * Math.max(w.hear, 0.25 * (1 - w.speak));
          const a = Math.min(0.85, said * 1.25 * fade + heard * 0.9 * fade);
          if (a > 0.015) line(coast.path, cy, f, said > heard ? EMBER : FOAM, a, 1.1);
        }

      const scan = calm ? 0.5 : ((t * 0.62) % 1.35) - 0.12;
      for (const r of rings) {
        const jitter = calm ? 0 : s.bands[r.band] * H * 0.07 * w.speak * (0.3 + r.k);
        const y = cy - H * 0.62 * lift * r.k - jitter;
        const near = Math.exp(-(((r.k - scan) / 0.1) ** 2)) * w.scan;
        const warm = Math.min(1, r.k * (0.75 + level * w.speak * 1.6));
        let rgb = r.k < 0.3 ? mix3(FOAM, STONE, r.k / 0.3) : mix3(STONE, EMBER, (r.k - 0.3) / 0.7);
        rgb = mix3(rgb, FOAM, w.hear * 0.65);
        rgb = mix3(rgb, EMBER, w.speak * warm * 0.6);
        rgb = mix3(rgb, STONE, near);
        const a = Math.min(1, (0.62 + 0.25 * Math.max(w.speak, w.hear) + near * 0.6) * (1 - w.mute * 0.55) * (1 - w.scan * 0.3 + near * 0.3));
        line(r.path, y, 1, rgb, a, 1.15 + near * 1.3 + level * w.speak * 0.5, 0.5);
        if (w.think > 0.03 && !calm) {
          c.save();
          c.setLineDash([46, 90]);
          c.lineDashOffset = -t * 170 * (0.6 + r.k * 0.7);
          line(r.path, y, 1, FOAM, w.think * 0.95, 2);
          c.restore();
        }
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [session]);

  return <canvas ref={ref} className={className} aria-hidden />;
}
