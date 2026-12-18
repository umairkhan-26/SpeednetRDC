"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";

const STORAGE_KEY = "snrdc_snow";
const SNOW_CHANGED_EVENT = "snrdc:snow-changed";

// Browser-only values, read with useSyncExternalStore so the server render and
// the first client render agree (no snow until the browser has been asked).
const never = () => () => {};
const festiveNow = () => isFestiveSeason(new Date());
const wantsLessMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const subscribeSnow = (onChange: () => void) => {
  window.addEventListener(SNOW_CHANGED_EVENT, onChange);
  return () => window.removeEventListener(SNOW_CHANGED_EVENT, onChange);
};
const snowWanted = () => {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
};

/** The festive season: 1 December to 6 January, then it switches itself off. */
export function isFestiveSeason(date: Date): boolean {
  const month = date.getMonth();
  return month === 11 || (month === 0 && date.getDate() <= 6);
}

interface Flake {
  x: number;
  y: number;
  radius: number;
  speed: number;
  sway: number;
  phase: number;
  /** Drawn as a small six-armed snowflake that turns slowly; otherwise a tiny dot. */
  star: boolean;
  spin: number;
}

/**
 * Falling snow over the whole site plus a small Christmas tree in the corner.
 * Pressing the tree turns the snow off or on (remembered on this device).
 * Snow is skipped for visitors who asked their device for less motion.
 */
export default function Snowfall() {
  const t = useTranslations("festive");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const festive = useSyncExternalStore(never, festiveNow, () => false);
  const calm = useSyncExternalStore(never, wantsLessMotion, () => false);
  const snowing = useSyncExternalStore(subscribeSnow, snowWanted, () => true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!festive || !snowing || calm || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    // A light sprinkle: a handful of flakes, not a blizzard.
    const count = Math.round(Math.min(26, Math.max(10, width / 60)));
    const make = (spread: boolean): Flake => {
      const star = Math.random() < 0.45;
      return {
        x: Math.random() * width,
        y: spread ? Math.random() * height : -10,
        radius: star ? 3 + Math.random() * 2.5 : 0.9 + Math.random() * 0.9,
        speed: 0.3 + Math.random() * 0.45,
        sway: 0.3 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        star,
        spin: (Math.random() - 0.5) * 0.01,
      };
    };
    const flakes = Array.from({ length: count }, () => make(true));

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas!.width = width * dpr;
      canvas!.height = height * dpr;
      canvas!.style.width = `${width}px`;
      canvas!.style.height = `${height}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    let frame = 0;
    let time = 0;
    function draw() {
      time += 0.016;
      ctx!.clearRect(0, 0, width, height);
      // Pale blue: visible on the white page and on dark areas.
      ctx!.fillStyle = "rgba(170,200,238,0.85)";
      ctx!.strokeStyle = "rgba(170,200,238,0.9)";
      ctx!.lineWidth = 1;
      ctx!.lineCap = "round";
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speed;
        f.x += Math.sin(time * f.sway + f.phase) * 0.3;
        if (f.y > height + 10) flakes[i] = make(false);
        else if (f.x < -10) f.x = width + 10;
        else if (f.x > width + 10) f.x = -10;
        if (f.star) {
          const turn = time * f.spin * 60 + f.phase;
          ctx!.beginPath();
          for (let a = 0; a < 3; a++) {
            const angle = turn + (a * Math.PI) / 3;
            const dx = Math.cos(angle) * f.radius;
            const dy = Math.sin(angle) * f.radius;
            ctx!.moveTo(f.x - dx, f.y - dy);
            ctx!.lineTo(f.x + dx, f.y + dy);
          }
          ctx!.stroke();
        } else {
          ctx!.beginPath();
          ctx!.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          ctx!.fill();
        }
      }
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, [festive, snowing, calm]);

  if (!festive) return null;

  function toggle() {
    try {
      window.localStorage.setItem(STORAGE_KEY, snowing ? "off" : "on");
    } catch {
      // Not remembered on this device.
    }
    window.dispatchEvent(new Event(SNOW_CHANGED_EVENT));
  }

  // Twinkling lights: colour, position in the 60 x 80 drawing, delay.
  const lights: [string, number, number, number][] = [
    ["#ff4d4d", 27, 30, 0],
    ["#ffd23f", 34, 38, 0.4],
    ["#4da3ff", 24, 47, 0.8],
    ["#ff4d4d", 37, 52, 1.2],
    ["#ffd23f", 20, 62, 0.2],
    ["#4da3ff", 31, 64, 0.6],
    ["#ff4d4d", 42, 66, 1],
  ];

  return (
    <>
      {snowing && !calm && <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-[55]" />}
      <button
        type="button"
        onClick={toggle}
        aria-pressed={snowing}
        aria-label={t("toggle")}
        title={t("toggle")}
        className="fixed bottom-3 start-3 z-[56] rounded-xl p-1 transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
      >
        <svg viewBox="0 0 60 80" className="h-16 w-12 drop-shadow-md sm:h-20 sm:w-[60px]" aria-hidden>
          <rect x="26" y="68" width="8" height="10" rx="1.5" fill="#7a4a21" />
          <path d="M30 26 L48 52 H12 Z" fill="#1f8a43" />
          <path d="M30 40 L52 68 H8 Z" fill="#17703a" />
          <path d="M30 14 L44 36 H16 Z" fill="#26a352" />
          <path d="M30 4 l2.6 5.4 5.9.8-4.3 4.1 1 5.9L30 17.4 24.8 20.2l1-5.9-4.3-4.1 5.9-.8Z" fill="#ffd23f" />
          {lights.map(([color, x, y, delay]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="2.2" fill={color} className="animate-twinkle motion-reduce:animate-none" style={{ animationDelay: `${delay}s` }} />
          ))}
        </svg>
      </button>
    </>
  );
}
