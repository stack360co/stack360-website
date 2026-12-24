'use client';

import { Play } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { pushEvent } from '@/lib/analytics';

type Props = {
  /** The name GA4's video events carry. */
  title: string;
  name: string;
  role: string;
  detail: string;
  quote: string;
  src: string;
  poster: string;
  captions: string;
  /** Shown on the play button, e.g. "0:50". */
  length: string;
  /**
   * `feature`: a large video beside a quote set at headline size. `compact`: a small thumbnail
   * beside the quote, which opens to full width once it plays, so three testimonials don't make a
   * long stack on phones.
   */
  layout?: 'feature' | 'compact';
};

/**
 * One client's video testimonial with the line we quote from it, for the page's dark proof field.
 * The video loads only when played, starting one pauses any other video on the page, and focus
 * moves to the video. The start and the end are sent as GA4's video_start and video_complete, once
 * each per page view. The poster is the overlay image only (not the video's poster attribute), so
 * it downloads once, optimised.
 */
export default function ClientVideo({
  title,
  name,
  role,
  detail,
  quote,
  src,
  poster,
  captions,
  length,
  layout = 'compact',
}: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const sent = useRef(new Set<string>());
  const focusOnStart = useRef(false);
  const [started, setStarted] = useState(false);
  const feature = layout === 'feature';

  useEffect(() => {
    if (started && focusOnStart.current) {
      focusOnStart.current = false;
      videoRef.current?.focus();
    }
  }, [started]);

  const sendOnce = (event: string) => {
    if (sent.current.has(event)) {
      return;
    }
    sent.current.add(event);
    pushEvent(event, { video_title: title });
  };

  const onPlay = () => {
    setStarted(true);
    sendOnce('video_start');
    for (const other of document.querySelectorAll('video')) {
      if (other !== videoRef.current && !other.paused) {
        other.pause();
      }
    }
  };

  const play = () => {
    focusOnStart.current = true;
    setStarted(true);
    void videoRef.current?.play();
  };

  const frameWidth = feature
    ? 'w-full max-w-[18rem] md:max-w-none'
    : started
      ? 'w-full max-w-[22rem]'
      : 'w-24 shrink-0 sm:w-28';

  return (
    <figure
      className={
        feature
          ? 'grid grid-cols-1 gap-lg md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:items-center md:gap-2xl'
          : `flex gap-md ${started ? 'flex-col' : 'items-start'}`
      }
    >
      <div
        className={`relative aspect-[4/5] overflow-hidden rounded-lg bg-neutral-900 ring-1 ring-neutral-800 ${frameWidth}`}
      >
        <video
          ref={videoRef}
          className="h-full w-full"
          aria-label={`${name}'s video`}
          controls={started}
          playsInline
          preload="none"
          onPlay={onPlay}
          onEnded={() => sendOnce('video_complete')}
        >
          <source src={src} type="video/mp4" />
          <track kind="captions" src={captions} srcLang="en" label="English" default />
        </video>

        {started ? null : (
          <button
            type="button"
            onClick={play}
            className={`group absolute inset-0 flex cursor-pointer justify-center focus-visible:outline-none ${
              feature ? 'items-end' : 'items-center'
            }`}
            aria-label={feature ? undefined : `Play ${name}'s video, ${length}`}
          >
            <Image
              src={poster}
              alt=""
              fill
              sizes={feature ? '(min-width: 768px) 36vw, 22rem' : '7rem'}
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
            {feature ? (
              <span className="relative mb-md flex items-center gap-2 rounded-full bg-neutral-950/90 py-1.5 pr-4 pl-1.5 text-sm font-semibold text-neutral-50 shadow-lg ring-primary ring-offset-2 ring-offset-neutral-950 transition-transform duration-200 ease-out group-hover:scale-105 group-focus-visible:ring-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary">
                  <Play className="h-4 w-4 fill-neutral-950 text-neutral-950" aria-hidden />
                </span>
                Watch {name} · {length}
              </span>
            ) : (
              <>
                <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-primary shadow-lg ring-primary ring-offset-2 ring-offset-neutral-950 transition-transform duration-200 ease-out group-hover:scale-110 group-focus-visible:ring-4">
                  <Play className="h-4 w-4 fill-neutral-950 text-neutral-950" aria-hidden />
                </span>
                <span className="absolute right-1.5 bottom-1.5 rounded-sm bg-neutral-950/85 px-1.5 py-0.5 text-xs font-semibold tabular-nums text-neutral-50">
                  {length}
                </span>
              </>
            )}
          </button>
        )}
      </div>
      <div className="min-w-0">
        <blockquote
          className={
            feature
              ? 'text-pretty text-xl font-semibold leading-snug tracking-tight text-neutral-50 md:text-2xl lg:text-3xl lg:leading-[1.25]'
              : 'text-pretty text-base leading-relaxed text-neutral-100'
          }
        >
          “{quote}”
        </blockquote>
        <figcaption
          className={`text-sm leading-relaxed text-neutral-400 ${feature ? 'mt-lg' : 'mt-sm'}`}
        >
          <span className="block font-semibold text-neutral-50">
            {name}, {role}
          </span>
          {detail}
        </figcaption>
      </div>
    </figure>
  );
}
