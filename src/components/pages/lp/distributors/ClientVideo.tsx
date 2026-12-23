'use client';

import { Play } from 'lucide-react';
import Image from 'next/image';
import { useRef, useState } from 'react';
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
};

/**
 * One client's video testimonial with the line we quote from it, for the page's dark proof field. The video loads only when
 * played, and starting one pauses any other video on the page. The start and the end are sent as
 * GA4's video_start and video_complete, once each per page view.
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
}: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const sent = useRef(new Set<string>());
  const [started, setStarted] = useState(false);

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

  return (
    <figure className="flex h-full flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-neutral-900 ring-1 ring-neutral-800">
        <video
          ref={videoRef}
          className="h-full w-full"
          controls={started}
          playsInline
          preload="none"
          poster={poster}
          onPlay={onPlay}
          onEnded={() => sendOnce('video_complete')}
        >
          <source src={src} type="video/mp4" />
          <track kind="captions" src={captions} srcLang="en" label="English" default />
        </video>

        {started ? null : (
          <button
            type="button"
            onClick={() => void videoRef.current?.play()}
            className="group absolute inset-0 flex cursor-pointer items-end justify-center focus-visible:outline-none"
            aria-label={`Play ${name}'s video, ${length}`}
          >
            <Image
              src={poster}
              alt=""
              fill
              sizes="(min-width: 768px) 33vw, 100vw"
              className="object-cover"
            />
            <span className="relative mb-md flex items-center gap-2 rounded-full bg-neutral-950/85 py-1.5 pr-4 pl-1.5 text-sm font-semibold text-neutral-50 shadow-lg ring-primary transition-transform group-hover:scale-105 group-focus-visible:ring-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary">
                <Play className="h-4 w-4 fill-neutral-50" aria-hidden />
              </span>
              Watch {name} · {length}
            </span>
          </button>
        )}
      </div>
      <div className="flex flex-1 flex-col pt-md">
        <blockquote className="text-pretty text-base leading-relaxed text-neutral-100">
          “{quote}”
        </blockquote>
        <figcaption className="mt-auto pt-md text-sm leading-relaxed text-neutral-400">
          <span className="block font-semibold text-neutral-50">
            {name}, {role}
          </span>
          {detail}
        </figcaption>
      </div>
    </figure>
  );
}
