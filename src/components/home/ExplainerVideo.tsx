"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Volume2, VolumeX } from "lucide-react";

/**
 * The explainer, looping without sound (browsers only autoplay muted video),
 * with a button to turn the sound on. It plays while it is on screen and
 * pauses when it isn't.
 */
export default function ExplainerVideo() {
  const t = useTranslations("homeRedesign");
  const locale = useLocale();
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const name = locale === "fr" ? "explainer-fr" : "explainer-en";

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.35 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  function toggle() {
    const video = ref.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
    if (!video.muted && video.paused) video.play().catch(() => {});
  }

  return (
    <div className="relative h-full overflow-hidden rounded-[2rem] bg-ink">
      <video
        key={name}
        ref={ref}
        className="size-full object-cover"
        src={`/video/${name}.mp4`}
        poster={`/video/${name}.jpg`}
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={t("videoLabel")}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={muted ? t("videoUnmute") : t("videoMute")}
        aria-pressed={!muted}
        className="absolute bottom-2 end-2 inline-flex items-center gap-2 rounded-full bg-white/95 p-2 sm:bottom-4 sm:end-4 sm:px-3.5 text-sm font-medium text-ink shadow-md transition hover:bg-white"
      >
        {muted ? <VolumeX className="size-4" aria-hidden /> : <Volume2 className="size-4" aria-hidden />}
        <span className="max-sm:hidden">{muted ? t("videoUnmute") : t("videoMute")}</span>
      </button>
    </div>
  );
}
