"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Heart, Sparkles, X } from "lucide-react";

interface MemoryPhoto {
  src: string;
  caption: string;
  tilt: string;
}

const MEMORY_PHOTOS: MemoryPhoto[] = [
  {
    src: "/photos/photo-10.jpg",
    caption: "Pure elegance ✨",
    tilt: "-rotate-1",
  },
  {
    src: "/photos/photo-1.png",
    caption: "That shy smile 💕",
    tilt: "rotate-1",
  },
  {
    src: "/photos/photo-8.jpg",
    caption: "Always glowing 🌸",
    tilt: "-rotate-1",
  },
  {
    src: "/photos/photo-9.jpg",
    caption: "Sunshine vibes ☀️",
    tilt: "rotate-1",
  },
  {
    src: "/photos/photo-3.jpg",
    caption: "Cutest eyes 💫",
    tilt: "-rotate-1",
  },
  {
    src: "/photos/photo-5.png",
    caption: "Sweetest soul 🎀",
    tilt: "rotate-1",
  },
  {
    src: "/photos/photo-2.jpg",
    caption: "My favorite person 💖",
    tilt: "-rotate-1",
  },
  {
    src: "/photos/photo-7.jpg",
    caption: "Golden heart ✨",
    tilt: "rotate-1",
  },
  {
    src: "/photos/photo-4.jpg",
    caption: "Forever pretty 🌷",
    tilt: "-rotate-1",
  },
  {
    src: "/photos/photo-6.jpg",
    caption: "Chapter 23 Queen 👑",
    tilt: "rotate-1",
  },
];

export default function MemoriesGallery() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % MEMORY_PHOTOS.length
        );
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + MEMORY_PHOTOS.length) % MEMORY_PHOTOS.length
        );
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [activeIndex]);

  return (
    <section className="space-y-6 pt-2">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-rose-200/80 bg-white/80 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A22F54]">
          <Sparkles className="h-3.5 w-3.5 text-[#D49B4B]" />
          <span>Made Just For You</span>
        </div>
        <h2 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#2C1820]">
          The Birthday Girl ✨
        </h2>
        <p className="text-xs sm:text-sm text-[#7B5864] max-w-md mx-auto">
          Every smile of yours is my favorite view. Tap any photo to open it
          full screen 💕
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
        {MEMORY_PHOTOS.map((photo, idx) => (
          <button
            key={photo.src}
            type="button"
            onClick={() => setActiveIndex(idx)}
            className={`group text-left rounded-3xl bg-white p-2.5 pb-3.5 border border-rose-200/70 shadow-md shadow-rose-100/70 transition duration-300 ${photo.tilt} hover:rotate-0 hover:-translate-y-1.5 hover:shadow-xl cursor-pointer`}
          >
            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-rose-50">
              <Image
                src={photo.src}
                alt={photo.caption}
                fill
                sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 18vw"
                className="object-cover object-top transition duration-500 group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2C1820]/25 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition" />
            </div>
            <div className="mt-2.5 px-1 flex items-center justify-between gap-1">
              <span className="font-editorial text-base font-medium text-[#2C1820] truncate">
                {photo.caption}
              </span>
              <Heart className="h-3.5 w-3.5 text-[#C84B70] opacity-70 group-hover:fill-current transition shrink-0" />
            </div>
          </button>
        ))}
      </div>

      {/* Fullscreen Lightbox */}
      {activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E0F14]/85 p-4 backdrop-blur-md animate-fade-in-up"
          onClick={() => setActiveIndex(null)}
        >
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            className="absolute top-5 right-5 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/25 transition cursor-pointer"
            aria-label="Close photo"
          >
            <X className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setActiveIndex(
                (activeIndex - 1 + MEMORY_PHOTOS.length) % MEMORY_PHOTOS.length
              );
            }}
            className="absolute left-3 sm:left-6 rounded-full bg-white/15 p-3 text-white hover:bg-white/25 transition cursor-pointer"
            aria-label="Previous photo"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          <div
            className="relative max-w-md w-full rounded-3xl bg-white p-3 pb-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-rose-50">
              <Image
                src={MEMORY_PHOTOS[activeIndex].src}
                alt={MEMORY_PHOTOS[activeIndex].caption}
                fill
                sizes="(max-width: 640px) 90vw, 448px"
                className="object-cover object-top"
                priority
              />
            </div>
            <div className="mt-3 px-2 flex items-center justify-between">
              <p className="font-editorial text-2xl font-semibold text-[#2C1820]">
                {MEMORY_PHOTOS[activeIndex].caption}
              </p>
              <span className="text-xs font-medium text-[#7B5864]">
                {activeIndex + 1} / {MEMORY_PHOTOS.length}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setActiveIndex((activeIndex + 1) % MEMORY_PHOTOS.length);
            }}
            className="absolute right-3 sm:right-6 rounded-full bg-white/15 p-3 text-white hover:bg-white/25 transition cursor-pointer"
            aria-label="Next photo"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
      )}
    </section>
  );
}
