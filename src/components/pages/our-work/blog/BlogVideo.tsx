'use client';

import { Play } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import type { BlogVideo as Video } from '@/constants/component/blog-posts-data';

/**
 * One of our YouTube videos, as a click-to-play poster. Nothing loads from YouTube until the
 * visitor presses play: the poster is our own image, so the article stays fast and sets no
 * third-party cookies on its own. Pressing play swaps in the youtube-nocookie.com player (the
 * privacy notice says so). Without JavaScript, the caption links to the video on YouTube.
 */
export default function BlogVideo({ video }: { video: Video }) {
  const [playing, setPlaying] = useState(false);
  const watchUrl = video.vertical
    ? `https://www.youtube.com/shorts/${video.id}`
    : `https://www.youtube.com/watch?v=${video.id}`;

  return (
    <figure className="space-y-sm">
      <div
        className={`relative overflow-hidden rounded-xl border border-neutral-200 bg-neutral-900 ${
          video.vertical ? 'mx-auto aspect-[9/16] w-full max-w-[22rem]' : 'aspect-video w-full'
        }`}
      >
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
            title={video.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Play the video: ${video.title}`}
            className="group absolute inset-0 h-full w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <Image
              src={video.poster}
              alt=""
              fill
              sizes={video.vertical ? '22rem' : '(min-width: 1024px) 64rem, 100vw'}
              className="object-cover"
            />
            {/* Shorts posters carry their headline in the middle, so the button sits lower. */}
            <span
              className={`absolute inset-0 flex justify-center ${
                video.vertical ? 'items-end pb-[22%]' : 'items-center'
              }`}
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-neutral-900/80 text-neutral-50 shadow-lg ring-1 ring-neutral-50/30 transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100">
                <Play className="ml-1 h-7 w-7" fill="currentColor" aria-hidden />
              </span>
            </span>
          </button>
        )}
      </div>
      <figcaption
        className={`text-xs leading-relaxed text-neutral-500 ${video.vertical ? 'text-center' : ''}`}
      >
        {video.title}.{' '}
        <a
          href={watchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-neutral-700 underline underline-offset-2 hover:text-primary"
        >
          Watch on YouTube
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        . The player loads from YouTube when you press play.
      </figcaption>
    </figure>
  );
}
