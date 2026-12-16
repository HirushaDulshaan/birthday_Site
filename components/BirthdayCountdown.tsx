"use client";

import React, { useEffect, useState } from "react";
import { CalendarHeart } from "lucide-react";

interface TimeLeft {
  isBirthdayToday: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  targetYear: number;
}

function getBirthdayTimeLeft(): TimeLeft {
  const now = new Date();
  const month = now.getMonth(); // 0 = January
  const date = now.getDate();

  if (month === 0 && date === 25) {
    return {
      isBirthdayToday: true,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      targetYear: now.getFullYear(),
    };
  }

  const targetYear =
    month > 0 || (month === 0 && date > 25)
      ? now.getFullYear() + 1
      : now.getFullYear();

  const target = new Date(targetYear, 0, 25, 0, 0, 0, 0);
  const diff = Math.max(0, target.getTime() - now.getTime());

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return {
    isBirthdayToday: false,
    days,
    hours,
    minutes,
    seconds,
    targetYear,
  };
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

export default function BirthdayCountdown() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    const update = () => setTimeLeft(getBirthdayTimeLeft());
    const init = setTimeout(update, 0);
    const interval = setInterval(update, 1000);
    return () => {
      clearTimeout(init);
      clearInterval(interval);
    };
  }, []);

  if (!timeLeft) {
    return (
      <div className="mt-7 mx-auto max-w-lg h-24 rounded-3xl bg-white/50 border border-rose-100 animate-pulse" />
    );
  }

  if (timeLeft.isBirthdayToday) {
    return (
      <div className="mt-7 mx-auto max-w-lg glass-card rounded-3xl px-6 py-4 border-2 border-[#D49B4B]/50">
        <p className="font-editorial text-2xl sm:text-3xl font-semibold gold-shimmer-text">
          🎉 Happy 23rd Birthday Today! 🎂✨
        </p>
      </div>
    );
  }

  const units = [
    { label: "Days", value: String(timeLeft.days) },
    { label: "Hours", value: pad(timeLeft.hours) },
    { label: "Mins", value: pad(timeLeft.minutes) },
    { label: "Secs", value: pad(timeLeft.seconds) },
  ];

  return (
    <div className="mt-7 mx-auto max-w-lg glass-card rounded-3xl px-5 py-4 border border-rose-200/80 space-y-3">
      <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A22F54]">
        <CalendarHeart className="h-3.5 w-3.5 text-[#D49B4B]" />
        <span>Countdown to January 25, {timeLeft.targetYear}</span>
      </div>

      <div className="grid grid-cols-4 gap-2.5">
        {units.map((u) => (
          <div
            key={u.label}
            className="rounded-2xl bg-white/85 border border-rose-100 py-2.5 px-2 shadow-sm"
          >
            <div className="font-editorial text-2xl sm:text-3xl font-bold text-[#2C1820] tabular-nums">
              {u.value}
            </div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#7B5864]">
              {u.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
