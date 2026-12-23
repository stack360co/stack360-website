'use client';

import { Play } from 'lucide-react';
import { useRef, useState } from 'react';
import { pushEvent } from '@/lib/analytics';

/** Below Tailwind's md breakpoint the page plays the 4:5 phone cut, whose text is sized for phones. */
const PHONE_MEDIA = '(max-width: 767px)';
const PROGRESS_MARKS = [25, 50, 75] as const;

type Props = {
  title: string;
  src: string;
  poster: string;
  phoneSrc?: string;
  phonePoster?: string;
  /** Shown on the play button, e.g. "1:31". */
  length: string;
};

/**
 * The landing page video. Its poster carries a large play button, because the browser's own
 * controls are small and, on phones, cover the poster's text. Plays, 25/50/75% and the end are
 * sent as GA4's video events (video_start, video_progress, video_complete), each once per page
 * view, so we can see whether visitors watch it. pushEvent sends these to the data layer only.
 */
export default function VslPlayer({ title, src, poster, phoneSrc, phonePoster, length }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const sent = useRef(new Set<string>());
  const [started, setStarted] = useState(false);

  const sendOnce = (key: string, event: string, extra: Record<string, string> = {}) => {
    if (sent.current.has(key)) {
      return;
    }
    sent.current.add(key);
    pushEvent(event, { video_title: title, ...extra });
  };

  const start = () => {
    setStarted(true);
    void videoRef.current?.play();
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

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-neutral-200 bg-neutral-950 shadow-lg ${
        phoneSrc ? 'aspect-[4/5] md:aspect-video' : 'aspect-video'
      }`}
    >
      {/* biome-ignore lint/a11y/useMediaCaption: the captions are burned into the video itself */}
      <video
        ref={videoRef}
        className="h-full w-full"
        controls={started}
        playsInline
        preload="metadata"
        onPlay={() => {
          setStarted(true);
          sendOnce('start', 'video_start');
        }}
        onTimeUpdate={onTimeUpdate}
        onEnded={() => sendOnce('complete', 'video_complete')}
      >
        {phoneSrc ? <source src={phoneSrc} type="video/mp4" media={PHONE_MEDIA} /> : null}
        <source src={src} type="video/mp4" />
      </video>

      {started ? null : (
        <button
          type="button"
          onClick={start}
          className="group absolute inset-0 flex cursor-pointer items-end justify-center focus-visible:outline-none"
          aria-label={`Play the video: how it works, ${length}`}
        >
          <picture className="absolute inset-0">
            {phonePoster ? <source srcSet={phonePoster} media={PHONE_MEDIA} /> : null}
            <img src={poster} alt="" className="h-full w-full object-cover" />
          </picture>
          <span className="relative mb-[2.5%] flex items-center gap-3 rounded-full bg-neutral-950/85 py-1.5 pr-5 pl-1.5 md:mb-[7%] md:py-2 md:pl-2 text-sm font-semibold text-neutral-50 shadow-lg ring-primary transition-transform group-hover:scale-105 group-focus-visible:ring-4 md:text-base">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary md:h-12 md:w-12">
              <Play className="h-5 w-5 fill-neutral-50" aria-hidden />
            </span>
            Watch how it works · {length}
          </span>
        </button>
      )}
    </div>
  );
}
