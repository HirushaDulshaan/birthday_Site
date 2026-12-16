"use client";

import React from "react";
import Image from "next/image";

interface FloatingBubble {
  src: string;
  positionClass: string;
  sizeClass: string;
  animClass: string;
  opacityClass: string;
}

const BUBBLES: FloatingBubble[] = [
  {
    src: "/photos/photo-1.png",
    positionClass: "top-[10%] left-[4%]",
    sizeClass: "h-24 w-24 sm:h-28 sm:w-28",
    animClass: "animate-drift-a",
    opacityClass: "opacity-25",
  },
  {
    src: "/photos/photo-8.jpg",
    positionClass: "top-[14%] right-[5%]",
    sizeClass: "h-28 w-28 sm:h-32 sm:w-32",
    animClass: "animate-drift-b",
    opacityClass: "opacity-25",
  },
  {
    src: "/photos/photo-3.jpg",
    positionClass: "top-[42%] left-[7%]",
    sizeClass: "h-20 w-20 sm:h-24 sm:w-24",
    animClass: "animate-drift-c",
    opacityClass: "opacity-20",
  },
  {
    src: "/photos/photo-9.jpg",
    positionClass: "top-[48%] right-[6%]",
    sizeClass: "h-24 w-24 sm:h-28 sm:w-28",
    animClass: "animate-drift-a",
    opacityClass: "opacity-20",
  },
  {
    src: "/photos/photo-5.png",
    positionClass: "bottom-[16%] left-[10%]",
    sizeClass: "h-24 w-24 sm:h-28 sm:w-28",
    animClass: "animate-drift-b",
    opacityClass: "opacity-20",
  },
  {
    src: "/photos/photo-6.jpg",
    positionClass: "bottom-[12%] right-[10%]",
    sizeClass: "h-20 w-20 sm:h-24 sm:w-24",
    animClass: "animate-drift-c",
    opacityClass: "opacity-25",
  },
  {
    src: "/photos/photo-2.jpg",
    positionClass: "top-[72%] left-[45%]",
    sizeClass: "h-20 w-20 sm:h-24 sm:w-24",
    animClass: "animate-drift-a",
    opacityClass: "opacity-15",
  },
];

export default function FloatingPhotoBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {BUBBLES.map((b) => (
        <div
          key={b.src}
          className={`absolute ${b.positionClass} ${b.sizeClass} ${b.animClass} ${b.opacityClass}`}
        >
          <div className="relative h-full w-full overflow-hidden rounded-full border-2 border-white/70 shadow-lg shadow-rose-200/40">
            <Image
              src={b.src}
              alt=""
              fill
              sizes="128px"
              className="object-cover object-top"
            />
          </div>
        </div>
      ))}
    </div>
  );
}
