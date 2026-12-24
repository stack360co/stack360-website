'use client';

import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { getImageProps } from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { pushEvent } from '@/lib/analytics';

/** Below Tailwind's md breakpoint the hero frame is square, so phones get the square cut. */
const PHONE_MEDIA = '(max-width: 767px)';
/** Frame 0 of each cut is its poster, so a loop starts just after it. */
const LOOP_START = 0.05;

type Props = {
  /** The name GA4's video events carry. */
  title: string;
  /** The 16:9 cut, from md. */
  src: string;
  /** The square cut for phones, with a clear strip at the bottom for the play button. */
  squareSrc: string;
  poster: string;
  squarePoster: string;
  /** Seconds. The loop goes back to the start here, before the cut's end card: the page has its own. */
  loopEnd: number;
  label: string;
};

/** The video fills the square frame on phones; from md it is 16:9 at the top of the 3:2 frame. */
const videoBox = 'absolute inset-x-0 top-0 h-full w-full object-cover md:aspect-video md:h-auto';

/** The strip under the video from md, ruled like the video's own background. */
const STRIP_GRID = {
  backgroundImage:
    'linear-gradient(to right, rgb(255 255 255 / 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgb(255 255 255 / 0.05) 1px, transparent 1px)',
  backgroundSize: '2rem 2rem',
};

const iconButton =
  'flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-neutral-950/80 text-neutral-50 shadow-md transition-colors hover:bg-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:h-10 md:w-10';

/**
 * The hero video's cover: the 30-second product demo (an emailed PO becoming a checked draft
 * estimate in QuickBooks Online), looping without sound behind the play button. Its captions are
 * burned in. It starts once the page has loaded (the poster shows until then, and nothing downloads
 * before) and pauses while scrolled away; with reduced motion it waits for a tap. The buttons in the
 * corner turn its voice-over on (from the start, until the loop comes round) and pause it. Turning
 * the sound on is sent as GA4's video_start, and hearing it through as video_complete.
 */
export default function DemoCover({
  title,
  src,
  squareSrc,
  poster,
  squarePoster,
  loopEnd,
  label,
}: Props) {
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const sent = useRef(new Set<string>());
  const userPaused = useRef(false);
  const soundOnRef = useRef(false);
  const [shown, setShown] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [soundOn, setSoundOn] = useState(false);

  const sendOnce = (event: string) => {
    if (sent.current.has(event)) {
      return;
    }
    sent.current.add(event);
    pushEvent(event, { video_title: title });
  };

  const setSound = (on: boolean) => {
    const video = videoRef.current;
    if (video) {
      video.muted = !on;
    }
    soundOnRef.current = on;
    setSoundOn(on);
  };

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    let observer: IntersectionObserver | undefined;
    const watch = () => {
      observer = new IntersectionObserver(
        ([entry]) => {
          const video = videoRef.current;
          if (!video) {
            return;
          }
          if (!entry.isIntersecting) {
            video.pause();
            video.muted = true;
            soundOnRef.current = false;
            setSoundOn(false);
            return;
          }
          if (!userPaused.current) {
            video.muted = !soundOnRef.current;
            void video.play().catch(() => undefined);
          }
        },
        { threshold: 0.5 }
      );
      observer.observe(frame);
    };
    // The page and the poster come first: the video starts downloading only after load.
    if (document.readyState === 'complete') {
      watch();
    } else {
      window.addEventListener('load', watch, { once: true });
    }
    return () => {
      window.removeEventListener('load', watch);
      observer?.disconnect();
    };
  }, []);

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

  const onTimeUpdate = () => {
    const video = videoRef.current;
    if (!video || video.currentTime < loopEnd) {
      return;
    }
    if (soundOnRef.current) {
      sendOnce('video_complete');
      setSound(false);
    }
    video.currentTime = LOOP_START;
  };

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) {
      return;
    }
    if (soundOnRef.current) {
      setSound(false);
      return;
    }
    setSound(true);
    userPaused.current = false;
    video.currentTime = LOOP_START;
    void video.play().catch(() => setSound(false));
    sendOnce('video_start');
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) {
      return;
    }
    if (playing) {
      userPaused.current = true;
      video.pause();
    } else {
      userPaused.current = false;
      void video.play().catch(() => undefined);
    }
  };

  // One <picture>: phones load the square poster, wider screens the 16:9 one. It is the first
  // screen's largest image, so it loads eagerly at high priority.
  const common = { alt: '', fetchPriority: 'high', loading: 'eager' } as const;
  const {
    props: { srcSet: wideSrcSet },
  } = getImageProps({ ...common, src: poster, width: 1920, height: 1080, sizes: '56rem' });
  const {
    props: { srcSet: squareSrcSet, ...img },
  } = getImageProps({ ...common, src: squarePoster, width: 1080, height: 1080, sizes: '100vw' });

  return (
    <div ref={frameRef} className="absolute inset-0 bg-neutral-950" style={STRIP_GRID}>
      <picture>
        <source
          media="(min-width: 768px)"
          srcSet={wideSrcSet}
          sizes="(min-width: 896px) 56rem, 100vw"
        />
        <source srcSet={squareSrcSet} sizes="100vw" />
        <img {...img} alt="" className={videoBox} />
      </picture>

      <video
        ref={videoRef}
        className={`${videoBox} transition-opacity duration-300 ${
          shown ? 'opacity-100' : 'opacity-0'
        }`}
        aria-label={label}
        muted
        playsInline
        preload="none"
        onPlaying={() => {
          setShown(true);
          setPlaying(true);
        }}
        onPause={() => setPlaying(false)}
        onTimeUpdate={onTimeUpdate}
      >
        <source src={squareSrc} type="video/mp4" media={PHONE_MEDIA} />
        <source src={src} type="video/mp4" />
      </video>

      {/*
        Above the play button, which covers the whole frame: top left on phones, clear of the demo's
        clicks, and from md in the strip, beside the play button.
      */}
      <div className="absolute top-2 left-2 z-10 flex gap-1.5 md:top-auto md:bottom-[calc(7.8%-1.25rem)] md:left-[2.5%]">
        <button
          type="button"
          onClick={toggleSound}
          aria-label={soundOn ? "Turn off the demo's sound" : "Turn on the demo's sound"}
          className={iconButton}
        >
          {soundOn ? (
            <Volume2 className="h-4 w-4" aria-hidden />
          ) : (
            <VolumeX className="h-4 w-4" aria-hidden />
          )}
        </button>
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? 'Pause the demo' : 'Play the demo'}
          className={iconButton}
        >
          {playing ? (
            <Pause className="h-4 w-4" aria-hidden />
          ) : (
            <Play className="h-4 w-4" aria-hidden />
          )}
        </button>
      </div>
    </div>
  );
}
