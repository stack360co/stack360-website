'use client';

import { Play } from 'lucide-react';
import { getImageProps } from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { pushEvent } from '@/lib/analytics';

/** Below Tailwind's md breakpoint the page plays the 4:5 phone cut, whose text is sized for phones. */
const PHONE_MEDIA = '(max-width: 767px)';
const PROGRESS_MARKS = [25, 50, 75] as const;

type Props = {
  /** The name GA4's video events carry. */
  title: string;
  /** The 16:9 cut, from md. */
  src: string;
  /** The 4:5 cut for phones, with text sized to read in a phone-width player. */
  phoneSrc: string;
  /** Shown on the play button, e.g. "1:34". */
  length: string;
  /** The cover until play, 16:9 (from md): the video's title frame. */
  poster: string;
  /** The phone cut's title frame, square: the top of its 4:5 frame. */
  phonePoster: string;
};

/**
 * The cover: on phones it fills the square frame; from md it is 16:9 at the top of the 3:2 frame,
 * over the strip for the button.
 */
const coverBox =
  'absolute inset-x-0 top-0 h-full w-full object-cover object-top md:aspect-video md:h-auto';

/** The strip under the cover from md, ruled like the video's own background. */
const STRIP_GRID = {
  backgroundImage:
    'linear-gradient(to right, rgb(255 255 255 / 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgb(255 255 255 / 0.05) 1px, transparent 1px)',
  backgroundSize: '2rem 2rem',
};

/**
 * The landing page video. Until someone presses play, the frame shows the video's title frame behind
 * a large play button (the browser's own controls are small) and nothing downloads; nothing plays on
 * its own (Waris, 24 Dec 2026). Play starts it from the beginning with sound, pauses any other video
 * on the page and moves focus to the video. Plays, 25/50/75% and the end are sent as GA4's video
 * events (video_start, video_progress, video_complete), each once per page view.
 */
export default function VslPlayer({ title, src, phoneSrc, length, poster, phonePoster }: Props) {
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

  // The browser picks a <source> only when the video loads, so when the screen crosses the phone
  // breakpoint (a phone turned sideways) load the other cut at the same moment: both cuts share one
  // timeline.
  useEffect(() => {
    const query = window.matchMedia(PHONE_MEDIA);
    const onChange = () => {
      const video = videoRef.current;
      if (!video?.currentSrc) {
        return;
      }
      const at = video.currentTime;
      const resume = !video.paused;
      video.addEventListener(
        'loadedmetadata',
        () => {
          video.currentTime = at;
          if (resume) {
            void video.play().catch(() => undefined);
          }
        },
        { once: true }
      );
      video.load();
    };
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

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
    void videoRef.current?.play().catch(() => undefined);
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

  // Before play the frame is square on phones (so the button under it fits on the first screen) and
  // 3:2 from md, narrower on short laptop screens so the strip and its button stay on the first
  // screen; after play it takes the cut's shape, 4:5 or 16:9.
  const phoneAspect = started ? 'aspect-[4/5]' : 'aspect-square';
  const wideAspect = started
    ? 'md:aspect-video'
    : 'md:mx-auto md:aspect-[3/2] md:max-w-[max(28rem,min(100%,calc((100svh_-_24.5rem)_*_1.5)))]';

  // One <picture>: phones load the square cover, wider screens the 16:9 one. It is the first screen's
  // largest image, so it loads eagerly at high priority.
  const common = { alt: '', fetchPriority: 'high', loading: 'eager' } as const;
  const {
    props: { srcSet: wideSrcSet },
  } = getImageProps({ ...common, src: poster, width: 1920, height: 1080, sizes: '56rem' });
  const {
    props: { srcSet: phoneSrcSet, ...img },
  } = getImageProps({ ...common, src: phonePoster, width: 1080, height: 1080, sizes: '100vw' });

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950 shadow-lg ${phoneAspect} ${wideAspect}`}
      style={started ? undefined : STRIP_GRID}
    >
      {/* Until play the cover sits on top of the video. */}
      {/* biome-ignore lint/a11y/useMediaCaption: the captions are burned into the video itself */}
      <video
        ref={videoRef}
        className="h-full w-full"
        aria-label="How it works, the video"
        controls={started}
        playsInline
        preload="none"
        onPlay={onPlay}
        onTimeUpdate={onTimeUpdate}
        onEnded={() => sendOnce('complete', 'video_complete')}
      >
        <source src={phoneSrc} type="video/mp4" media={PHONE_MEDIA} />
        <source src={src} type="video/mp4" />
      </video>

      {started ? null : (
        <>
          <picture>
            <source
              media="(min-width: 768px)"
              srcSet={wideSrcSet}
              sizes="(min-width: 896px) 56rem, 100vw"
            />
            <source srcSet={phoneSrcSet} sizes="100vw" />
            <img {...img} alt="" className={coverBox} />
          </picture>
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
        </>
      )}
    </div>
  );
}
