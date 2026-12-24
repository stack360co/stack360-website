'use client';

import { Play } from 'lucide-react';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { pushEvent } from '@/lib/analytics';

/** Below Tailwind's md breakpoint the page plays the 4:5 phone cut, whose text is sized for phones. */
const PHONE_MEDIA = '(max-width: 767px)';
const PROGRESS_MARKS = [25, 50, 75] as const;

type Props = {
  title: string;
  src: string;
  phoneSrc?: string;
  /** Shown on the play button, e.g. "1:31". */
  length: string;
  /**
   * Fills the frame behind the play button until the video starts. Controls of its own must sit
   * above the button (z-10), which covers the whole frame.
   */
  cover: ReactNode;
};

/**
 * The landing page video. Until it plays, the frame shows `cover` behind a large play button, because
 * the browser's own controls are small. Until play the frame is square on phones (so the button
 * under it fits on the first screen) and 3:2 from md, then takes the phone cut's 4:5 or 16:9. Starting it pauses any other
 * video on the page and moves focus to the video. Plays, 25/50/75% and the end are sent as GA4's
 * video events (video_start, video_progress, video_complete), each once per page view.
 */
export default function VslPlayer({ title, src, phoneSrc, length, cover }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const sent = useRef(new Set<string>());
  const focusOnStart = useRef(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (started && focusOnStart.current) {
      focusOnStart.current = false;
      videoRef.current?.focus();
    }
  }, [started]);

  const sendOnce = (key: string, event: string, extra: Record<string, string> = {}) => {
    if (sent.current.has(key)) {
      return;
    }
    sent.current.add(key);
    pushEvent(event, { video_title: title, ...extra });
  };

  const start = () => {
    focusOnStart.current = true;
    setStarted(true);
    void videoRef.current?.play();
  };

  const onPlay = () => {
    setStarted(true);
    sendOnce('start', 'video_start');
    for (const other of document.querySelectorAll('video')) {
      if (other !== videoRef.current && !other.paused) {
        other.pause();
      }
    }
  };

  const onTimeUpdate = () => {
    const video = videoRef.current;
    if (!video?.duration) {
      return;
    }
    const percent = (video.currentTime / video.duration) * 100;
    for (const mark of PROGRESS_MARKS) {
      if (percent >= mark) {
        sendOnce(`p${mark}`, 'video_progress', { video_percent: String(mark) });
      }
    }
  };

  // Before play the frame holds the cover: square on phones (its video has a strip for the button
  // built in) and 3:2 from md (a 16:9 video with a strip under it, so the button covers none of it),
  const phoneAspect = started ? 'aspect-[4/5]' : 'aspect-square';
  // and narrower on short laptop screens, so the strip and its button stay on the first screen.
  const wideAspect = started
    ? 'md:aspect-video'
    : 'md:mx-auto md:aspect-[3/2] md:max-w-[max(28rem,min(100%,calc((100svh_-_24.5rem)_*_1.5)))]';

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950 shadow-lg ${
        phoneSrc ? `${phoneAspect} ${wideAspect}` : 'aspect-video'
      }`}
    >
      {/* biome-ignore lint/a11y/useMediaCaption: the captions are burned into the video itself */}
      <video
        ref={videoRef}
        className="h-full w-full"
        aria-label="How it works, the video"
        controls={started}
        playsInline
        preload="metadata"
        onPlay={onPlay}
        onTimeUpdate={onTimeUpdate}
        onEnded={() => sendOnce('complete', 'video_complete')}
      >
        {phoneSrc ? <source src={phoneSrc} type="video/mp4" media={PHONE_MEDIA} /> : null}
        <source src={src} type="video/mp4" />
      </video>

      {started ? null : cover}
      {started ? null : (
        <button
          type="button"
          onClick={start}
          className="group absolute inset-0 flex cursor-pointer items-end justify-center focus-visible:outline-none"
        >
          <span className="relative mb-[4%] flex items-center gap-3 rounded-full bg-neutral-950/90 py-1.5 pr-5 pl-1.5 text-sm font-semibold text-neutral-50 shadow-lg ring-primary ring-offset-2 ring-offset-neutral-950 transition-transform duration-200 ease-out group-hover:scale-105 group-focus-visible:ring-4 md:mb-[calc(5.2%-1.75rem)] md:py-1.5 md:pl-1.5 md:text-base">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary md:h-11 md:w-11">
              <Play className="h-5 w-5 fill-neutral-950 text-neutral-950" aria-hidden />
            </span>
            Watch how it works · {length}
          </span>
        </button>
      )}
    </div>
  );
}
