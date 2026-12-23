"use client";

import { useEffect, useRef } from "react";

const COLORS = ["#f06104", "#ffb347", "#10b981", "#3b82f6", "#ec4899", "#facc15"];
const DURATION_MS = 4000;
const BURSTS = 7;

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  born: number;
  color: string;
}

/**
 * A few seconds of fireworks over the page, once per `id` in this browser.
 * Nothing for people who asked their device for less motion.
 */
export default function Fireworks({ id }: { id: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const key = `celebrated-${id}`;
    try {
      if (localStorage.getItem(key)) return;
    } catch {
      // No storage: celebrate anyway.
    }

    const scale = window.devicePixelRatio || 1;
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * scale;
    canvas.height = height * scale;
    context.scale(scale, scale);

    let sparks: Spark[] = [];
    let burst = 0;
    let frame = 0;
    let start = 0;
    let last = 0;

    function explode(now: number) {
      const x = width * (0.15 + Math.random() * 0.7);
      const y = height * (0.12 + Math.random() * 0.4);
      const color = COLORS[burst % COLORS.length];
      for (let i = 0; i < 70; i++) {
        const angle = (Math.PI * 2 * i) / 70;
        const speed = 60 + Math.random() * 190;
        sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, born: now, color });
      }
      burst++;
    }

    function draw(now: number) {
      if (!start) {
        start = now;
        last = now;
        // Marked as shown only once it really starts.
        try {
          localStorage.setItem(key, "1");
        } catch {}
      }
      const dt = Math.min(now - last, 50) / 1000;
      last = now;
      if (burst < BURSTS && now - start > burst * 420) explode(now);
      context!.clearRect(0, 0, width, height);
      sparks = sparks.filter((s) => now - s.born < 1500);
      for (const s of sparks) {
        s.vy += 120 * dt;
        s.vx *= 0.985;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        context!.globalAlpha = Math.max(0, 1 - (now - s.born) / 1500);
        context!.fillStyle = s.color;
        context!.beginPath();
        context!.arc(s.x, s.y, 2.6, 0, Math.PI * 2);
        context!.fill();
      }
      if (now - start < DURATION_MS) frame = requestAnimationFrame(draw);
      else context!.clearRect(0, 0, width, height);
    }

    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [id]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-50 h-full w-full" />;
}
