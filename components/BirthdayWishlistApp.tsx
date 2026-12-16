"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import {
  Sparkles,
  Plus,
  Send,
  Heart,
  ExternalLink,
  Pencil,
  Trash2,
  Search,
  Gift,
  PartyPopper,
  Check,
  Crown,
  Lock,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import {
  CATEGORIES,
  PRIORITIES,
  WishCategory,
  WishItem,
  WishPriority,
  createWishItem,
  decodeWishlistFromParam,
} from "@/lib/wishlist";
import WishModal from "@/components/WishModal";
import ShareModal from "@/components/ShareModal";
import BirthdayCountdown from "@/components/BirthdayCountdown";

const STORAGE_KEY_WISHES = "chapter23_wishes_v1";
const STORAGE_KEY_NAME = "chapter23_recipient_name_v1";

function triggerBirthdayConfetti() {
  confetti({
    particleCount: 65,
    spread: 75,
    origin: { y: 0.6 },
    colors: ["#C84B70", "#E88AA7", "#D49B4B", "#FCE4EC", "#FFF3D6"],
  });
}

export default function BirthdayWishlistApp() {
  const [wishes, setWishes] = useState<WishItem[]>([]);
  const [recipientName, setRecipientName] = useState<string>("My Love");
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState("My Love");
  const [hydrated, setHydrated] = useState(false);
  const [viewingShared, setViewingShared] = useState(false);

  // Inline quick-add input box state
  const [quickTitle, setQuickTitle] = useState("");
  const [quickCategory, setQuickCategory] = useState<WishCategory>("fashion");
  const [quickPriority, setQuickPriority] = useState<WishPriority>("dream");
  const [quickPrice, setQuickPrice] = useState("");
  const [quickLink, setQuickLink] = useState("");
  const [quickNotes, setQuickNotes] = useState("");
  const [showMoreDetails, setShowMoreDetails] = useState(false);
  const [isSubmittingQuick, setIsSubmittingQuick] = useState(false);
  const [justAddedToast, setJustAddedToast] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<
    WishCategory | "all"
  >("all");
  const [selectedPriority, setSelectedPriority] = useState<
    WishPriority | "all"
  >("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [isWishModalOpen, setIsWishModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<WishItem | null>(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadInitial() {
      const params = new URLSearchParams(window.location.search);
      const sharedParam = params.get("list");

      if (sharedParam) {
        const decoded = decodeWishlistFromParam(sharedParam);
        if (decoded && active) {
          setWishes(decoded.wishes);
          setRecipientName(decoded.name || "My Love");
          setNameDraft(decoded.name || "My Love");
          setViewingShared(true);
          setHydrated(true);
          setTimeout(() => triggerBirthdayConfetti(), 350);
          return;
        }
      }

      try {
        const res = await fetch("/api/wishes", { cache: "no-store" });
        if (res.ok) {
          const data = (await res.json()) as {
            name?: string;
            wishes?: WishItem[];
          };
          if (active) {
            if (Array.isArray(data.wishes)) setWishes(data.wishes);
            if (data.name) {
              setRecipientName(data.name);
              setNameDraft(data.name);
            }
            setHydrated(true);
            return;
          }
        }
      } catch {
        // Fallback to localStorage below
      }

      try {
        const savedWishes = localStorage.getItem(STORAGE_KEY_WISHES);
        const savedName = localStorage.getItem(STORAGE_KEY_NAME);
        if (active) {
          if (savedWishes) setWishes(JSON.parse(savedWishes) as WishItem[]);
          if (savedName) {
            setRecipientName(savedName);
            setNameDraft(savedName);
          }
        }
      } catch {
        // Ignore
      }
      if (active) setHydrated(true);
    }

    loadInitial();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated || viewingShared) return;
    try {
      localStorage.setItem(STORAGE_KEY_WISHES, JSON.stringify(wishes));
    } catch {
      // Ignore
    }
  }, [wishes, hydrated, viewingShared]);

  useEffect(() => {
    if (!hydrated || viewingShared) return;
    try {
      localStorage.setItem(STORAGE_KEY_NAME, recipientName);
    } catch {
      // Ignore
    }
  }, [recipientName, hydrated, viewingShared]);

  const showToast = (msg: string) => {
    setJustAddedToast(msg);
    setTimeout(() => setJustAddedToast(null), 2600);
  };

  const handleSaveName = async () => {
    const trimmed = nameDraft.trim() || "My Love";
    setRecipientName(trimmed);
    setNameDraft(trimmed);
    setIsEditingName(false);

    if (!viewingShared) {
      try {
        await fetch("/api/wishes", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: trimmed }),
        });
      } catch {
        // Ignore
      }
    }
  };

  const addWishToServerAndState = async (
    data: Omit<WishItem, "id" | "createdAt">
  ) => {
    if (!viewingShared) {
      try {
        const res = await fetch("/api/wishes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        if (res.ok) {
          const json = (await res.json()) as { item: WishItem };
          setWishes((prev) => [json.item, ...prev]);
          return;
        }
      } catch {
        // Fallback to local state
      }
    }
    const newItem = createWishItem(data);
    setWishes((prev) => [newItem, ...prev]);
  };

  const handleQuickInputSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim() || isSubmittingQuick) return;

    setIsSubmittingQuick(true);
    let normalizedLink = quickLink.trim();
    if (
      normalizedLink &&
      !normalizedLink.startsWith("http://") &&
      !normalizedLink.startsWith("https://")
    ) {
      normalizedLink = `https://${normalizedLink}`;
    }

    await addWishToServerAndState({
      title: quickTitle.trim(),
      category: quickCategory,
      priority: quickPriority,
      price: quickPrice.trim() || undefined,
      link: normalizedLink || undefined,
      notes: quickNotes.trim() || undefined,
    });

    const addedTitle = quickTitle.trim();
    setQuickTitle("");
    setQuickPrice("");
    setQuickLink("");
    setQuickNotes("");
    setShowMoreDetails(false);
    setIsSubmittingQuick(false);
    triggerBirthdayConfetti();
    showToast(`Added "${addedTitle}" to your 23rd birthday list! 💕`);
  };

  const handleSaveWish = async (data: Omit<WishItem, "id" | "createdAt">) => {
    if (editingItem) {
      setWishes((prev) =>
        prev.map((item) =>
          item.id === editingItem.id ? { ...item, ...data } : item
        )
      );
      const targetId = editingItem.id;
      setEditingItem(null);
      setIsWishModalOpen(false);

      if (!viewingShared) {
        try {
          await fetch("/api/wishes", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: targetId, updates: data }),
          });
        } catch {
          // Ignore
        }
      }
      return;
    }

    await addWishToServerAndState(data);
    setIsWishModalOpen(false);
    triggerBirthdayConfetti();
    showToast(`Added "${data.title}" to your list! ✨`);
  };

  const handleToggleStar = async (id: string) => {
    const current = wishes.find((w) => w.id === id);
    const nextStarred = !current?.starred;

    setWishes((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, starred: nextStarred } : item
      )
    );

    if (!viewingShared) {
      try {
        await fetch("/api/wishes", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, updates: { starred: nextStarred } }),
        });
      } catch {
        // Ignore
      }
    }
  };

  const handleDeleteWish = async (id: string) => {
    setWishes((prev) => prev.filter((item) => item.id !== id));
    if (!viewingShared) {
      try {
        await fetch(`/api/wishes?id=${encodeURIComponent(id)}`, {
          method: "DELETE",
        });
      } catch {
        // Ignore
      }
    }
  };

  const handleSaveSharedToDevice = () => {
    setViewingShared(false);
    try {
      localStorage.setItem(STORAGE_KEY_WISHES, JSON.stringify(wishes));
      localStorage.setItem(STORAGE_KEY_NAME, recipientName);
      const url = new URL(window.location.href);
      url.searchParams.delete("list");
      window.history.replaceState({}, "", url.toString());
    } catch {
      // Ignore
    }
  };

  const filteredWishes = useMemo(() => {
    return wishes
      .filter((item) => {
        if (selectedCategory !== "all" && item.category !== selectedCategory) {
          return false;
        }
        if (selectedPriority !== "all" && item.priority !== selectedPriority) {
          return false;
        }
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          return (
            item.title.toLowerCase().includes(q) ||
            (item.notes?.toLowerCase().includes(q) ?? false)
          );
        }
        return true;
      })
      .sort((a, b) => Number(Boolean(b.starred)) - Number(Boolean(a.starred)));
  }, [wishes, selectedCategory, selectedPriority, searchQuery]);

  const dreamCount = useMemo(
    () => wishes.filter((w) => w.priority === "dream").length,
    [wishes]
  );

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Ambient romantic background */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute -top-32 -left-24 h-96 w-96 rounded-full bg-rose-200/45 blur-3xl" />
        <div className="absolute top-1/4 -right-24 h-[28rem] w-[28rem] rounded-full bg-amber-100/60 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-pink-200/35 blur-3xl" />
      </div>

      {/* Toast Notification */}
      {justAddedToast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-2xl bg-[#2C1820] px-4 py-3 text-xs sm:text-sm font-medium text-white shadow-xl border border-rose-300/30 animate-fade-in-up">
          {justAddedToast}
        </div>
      )}

      {/* Shared List Banner */}
      {viewingShared && (
        <div className="bg-gradient-to-r from-[#2C1820] via-[#5E283D] to-[#2C1820] text-white px-4 py-3 text-center text-xs sm:text-sm">
          <div className="mx-auto max-w-5xl flex flex-wrap items-center justify-center gap-3">
            <span>
              🎀 Viewing <strong>{recipientName}&apos;s</strong> 23rd Birthday
              Wishlist
            </span>
            <button
              type="button"
              onClick={handleSaveSharedToDevice}
              className="rounded-full bg-white/15 hover:bg-white/25 px-3.5 py-1 text-xs font-semibold transition cursor-pointer"
            >
              Edit / Save to My Device
            </button>
          </div>
        </div>
      )}

      {/* Top Nav */}
      <header className="mx-auto max-w-6xl px-4 sm:px-6 pt-6 flex items-center justify-between">
        <div className="inline-flex items-center gap-2 rounded-full border border-rose-200/80 bg-white/80 px-4 py-1.5 text-xs font-semibold tracking-wide text-[#9F3458] shadow-sm backdrop-blur">
          <Crown className="h-3.5 w-3.5 text-[#D49B4B]" />
          <span>CHAPTER 23 • BIRTHDAY EDITION</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={triggerBirthdayConfetti}
            className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-white/80 px-3.5 py-2 text-xs font-semibold text-[#6D4C57] hover:bg-rose-50 transition shadow-sm cursor-pointer"
            title="Celebrate!"
          >
            <PartyPopper className="h-3.5 w-3.5 text-[#C84B70]" />
            <span className="hidden sm:inline">Celebrate</span>
          </button>

          <button
            type="button"
            onClick={() => setIsShareModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#2C1820] px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-[#462633] transition cursor-pointer"
          >
            <Send className="h-3.5 w-3.5" />
            <span>Share List</span>
          </button>

          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-white/80 px-3 py-2 text-xs font-semibold text-[#7B5864] hover:bg-rose-50 hover:text-[#2C1820] transition shadow-sm"
            title="Admin Dashboard"
          >
            <Lock className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Admin</span>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 pt-10 pb-8 text-center animate-fade-in-up">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-[#FCE4EC] to-[#FFF3E0] border border-rose-200/80 shadow-lg animate-float-slow">
          <span className="text-3xl" role="img" aria-label="Birthday cake">
            🎂
          </span>
        </div>

        <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.22em] text-[#A22F54] mb-3">
          Happy 23rd Birthday
        </p>

        <h1 className="font-editorial text-5xl sm:text-7xl font-semibold tracking-tight text-[#2C1820] leading-[1.05]">
          Make a Wish,{" "}
          {isEditingName ? (
            <span className="inline-flex items-center gap-2 align-middle">
              <input
                type="text"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSaveName()}
                autoFocus
                className="w-48 sm:w-64 rounded-2xl border border-rose-300 bg-white px-3 py-1 text-3xl sm:text-5xl font-editorial text-[#C84B70] focus:outline-none focus:ring-4 focus:ring-rose-100"
              />
              <button
                type="button"
                onClick={handleSaveName}
                className="rounded-full bg-[#C84B70] p-2 text-white hover:bg-[#B03D60] cursor-pointer"
                aria-label="Save name"
              >
                <Check className="h-5 w-5" />
              </button>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => {
                setNameDraft(recipientName);
                setIsEditingName(true);
              }}
              className="group inline-flex items-center gap-2 gold-shimmer-text italic cursor-pointer"
              title="Click to change name"
            >
              <span>{recipientName}</span>
              <Pencil className="h-4 w-4 text-[#C84B70]/60 opacity-0 group-hover:opacity-100 transition" />
            </button>
          )}
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-[#6D4C57]">
          Type anything your heart desires for your 23rd birthday right below —
          gifts, outfits, date ideas, or surprises — and it will be saved to
          your list automatically! 💕
        </p>

        <BirthdayCountdown />

        {/* Mini Stats */}
        <div className="mt-7 grid grid-cols-3 gap-3 max-w-md mx-auto">
          <div className="glass-card rounded-2xl px-4 py-3">
            <div className="font-editorial text-2xl font-bold text-[#2C1820]">
              23
            </div>
            <div className="text-[11px] font-medium text-[#7B5864]">
              Golden Chapter
            </div>
          </div>
          <div className="glass-card rounded-2xl px-4 py-3">
            <div className="font-editorial text-2xl font-bold text-[#C84B70]">
              {wishes.length}
            </div>
            <div className="text-[11px] font-medium text-[#7B5864]">
              Wishes Added
            </div>
          </div>
          <div className="glass-card rounded-2xl px-4 py-3">
            <div className="font-editorial text-2xl font-bold text-[#C58A3A]">
              {dreamCount}
            </div>
            <div className="text-[11px] font-medium text-[#7B5864]">
              Dream Gifts ✨
            </div>
          </div>
        </div>
      </section>

      {/* Main Wishlist Section */}
      <main className="mx-auto max-w-6xl px-4 sm:px-6 pb-20 space-y-12">
        {/* Direct Inline Wish Input Box */}
        <section className="mx-auto max-w-3xl">
          <form
            onSubmit={handleQuickInputSubmit}
            className="glass-card rounded-3xl p-5 sm:p-6 border-2 border-rose-200/80 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#FCE4EC] to-[#FFF3E0] text-[#C84B70]">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-editorial text-2xl font-semibold text-[#2C1820]">
                    Add What You Want ✨
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowMoreDetails((v) => !v)}
                className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1.5 text-xs font-semibold text-[#A22F54] hover:bg-rose-100 transition cursor-pointer"
              >
                <span>{showMoreDetails ? "Hide details" : "Add link / note"}</span>
                {showMoreDetails ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                required
                value={quickTitle}
                onChange={(e) => setQuickTitle(e.target.value)}
                placeholder="Type what you want (e.g., Dyson Airwrap, Gold Necklace, Romantic Dinner...)"
                className="flex-1 rounded-2xl border border-rose-200 bg-white px-4 py-3.5 text-sm text-[#2C1820] placeholder:text-[#B99AA5] focus:border-[#C84B70] focus:outline-none focus:ring-4 focus:ring-rose-100 transition"
              />
              <button
                type="submit"
                disabled={isSubmittingQuick || !quickTitle.trim()}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#C84B70] to-[#D4825A] px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-rose-200 hover:brightness-105 active:scale-[0.98] disabled:opacity-50 transition cursor-pointer whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                <span>{isSubmittingQuick ? "Adding..." : "Add to List"}</span>
              </button>
            </div>

            {/* Category & Priority quick pills */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {(Object.keys(CATEGORIES) as WishCategory[]).map((key) => {
                const cat = CATEGORIES[key];
                const active = quickCategory === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setQuickCategory(key)}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium border transition cursor-pointer ${
                      active
                        ? "bg-[#2C1820] text-white border-[#2C1820]"
                        : "bg-white/80 text-[#6D4C57] border-rose-100 hover:bg-rose-50"
                    }`}
                  >
                    <span>{cat.emoji}</span>
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>

            {showMoreDetails && (
              <div className="pt-2 border-t border-rose-100 space-y-3 animate-fade-in-up">
                <div className="grid grid-cols-3 gap-2">
                  {(Object.keys(PRIORITIES) as WishPriority[]).map((key) => {
                    const p = PRIORITIES[key];
                    const active = quickPriority === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setQuickPriority(key)}
                        className={`rounded-xl px-2.5 py-2 text-xs font-semibold border transition cursor-pointer ${
                          active
                            ? "border-[#C84B70] bg-[#FFF0F5] text-[#A22F54]"
                            : "border-rose-100 bg-white text-[#6D4C57] hover:bg-rose-50/40"
                        }`}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={quickPrice}
                    onChange={(e) => setQuickPrice(e.target.value)}
                    placeholder="Price / Budget (optional)"
                    className="w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm text-[#2C1820] placeholder:text-[#B99AA5] focus:border-[#C84B70] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={quickLink}
                    onChange={(e) => setQuickLink(e.target.value)}
                    placeholder="Product Link https://... (optional)"
                    className="w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm text-[#2C1820] placeholder:text-[#B99AA5] focus:border-[#C84B70] focus:outline-none"
                  />
                </div>

                <input
                  type="text"
                  value={quickNotes}
                  onChange={(e) => setQuickNotes(e.target.value)}
                  placeholder="Color, size, shade, or any note (optional)"
                  className="w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm text-[#2C1820] placeholder:text-[#B99AA5] focus:border-[#C84B70] focus:outline-none"
                />
              </div>
            )}
          </form>
        </section>

        {/* Filter & Search Bar */}
        <section className="glass-card rounded-3xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A98893]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search your wishes..."
                className="w-full rounded-2xl border border-rose-100 bg-white/90 pl-10 pr-4 py-2.5 text-sm text-[#2C1820] placeholder:text-[#B99AA5] focus:border-[#C84B70] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
              <button
                type="button"
                onClick={() => setSelectedPriority("all")}
                className={`whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                  selectedPriority === "all"
                    ? "bg-[#2C1820] text-white"
                    : "bg-white text-[#6D4C57] border border-rose-100 hover:bg-rose-50"
                }`}
              >
                All Vibes
              </button>
              {(Object.keys(PRIORITIES) as WishPriority[]).map((pKey) => (
                <button
                  key={pKey}
                  type="button"
                  onClick={() => setSelectedPriority(pKey)}
                  className={`whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                    selectedPriority === pKey
                      ? "bg-[#C84B70] text-white"
                      : "bg-white text-[#6D4C57] border border-rose-100 hover:bg-rose-50"
                  }`}
                >
                  {PRIORITIES[pKey].short}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-medium border transition cursor-pointer ${
                selectedCategory === "all"
                  ? "bg-[#FCE4EC] text-[#A22F54] border-[#F4B8CA]"
                  : "bg-white/80 text-[#6D4C57] border-rose-100 hover:bg-rose-50"
              }`}
            >
              ✨ Everything
            </button>
            {(Object.keys(CATEGORIES) as WishCategory[]).map((catKey) => {
              const cat = CATEGORIES[catKey];
              const active = selectedCategory === catKey;
              return (
                <button
                  key={catKey}
                  type="button"
                  onClick={() => setSelectedCategory(catKey)}
                  className={`whitespace-nowrap inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium border transition cursor-pointer ${
                    active
                      ? "bg-[#2C1820] text-white border-[#2C1820]"
                      : "bg-white/80 text-[#6D4C57] border-rose-100 hover:bg-rose-50"
                  }`}
                >
                  <span>{cat.emoji}</span>
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Wishlist Grid */}
        {!hydrated ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-48 rounded-3xl bg-white/60 border border-rose-100 animate-pulse"
              />
            ))}
          </div>
        ) : filteredWishes.length === 0 ? (
          <div className="glass-card rounded-3xl p-10 sm:p-14 text-center max-w-2xl mx-auto">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-[#C84B70]">
              <Gift className="h-7 w-7" />
            </div>
            <h2 className="font-editorial text-3xl font-semibold text-[#2C1820]">
              {wishes.length === 0
                ? "Your 23rd Birthday List is Ready!"
                : "No wishes match that filter"}
            </h2>
            <p className="mt-2 text-sm text-[#7B5864]">
              {wishes.length === 0
                ? "Type your first wish in the box above to get started!"
                : "Try clearing your search or switching categories."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredWishes.map((item) => {
              const cat = CATEGORIES[item.category];
              const prio = PRIORITIES[item.priority];
              return (
                <article
                  key={item.id}
                  className="group glass-card rounded-3xl overflow-hidden flex flex-col justify-between transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div>
                    <div
                      className={`bg-gradient-to-r ${cat.gradient} px-5 py-4 flex items-center justify-between border-b border-rose-100/70`}
                    >
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold ${cat.pill}`}
                      >
                        <span>{cat.emoji}</span>
                        <span>{cat.label}</span>
                      </span>

                      <button
                        type="button"
                        onClick={() => handleToggleStar(item.id)}
                        className={`rounded-full p-1.5 transition cursor-pointer ${
                          item.starred
                            ? "bg-white text-[#C84B70] shadow-sm"
                            : "text-[#9A7783] hover:bg-white/70 hover:text-[#C84B70]"
                        }`}
                        title="Mark as top favorite"
                        aria-label="Favorite wish"
                      >
                        <Heart
                          className={`h-4 w-4 ${
                            item.starred ? "fill-current" : ""
                          }`}
                        />
                      </button>
                    </div>

                    <div className="p-5 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-editorial text-2xl font-semibold text-[#2C1820] leading-snug">
                          {item.title}
                        </h3>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${prio.badge}`}
                        >
                          {prio.label}
                        </span>
                        {item.price && (
                          <span className="inline-flex items-center rounded-full bg-amber-50 border border-amber-200/80 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                            {item.price}
                          </span>
                        )}
                      </div>

                      {item.notes && (
                        <p className="text-xs leading-relaxed text-[#6D4C57] bg-rose-50/40 rounded-2xl p-3 border border-rose-100/60">
                          {item.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="px-5 pb-4 pt-2 flex items-center justify-between border-t border-rose-100/60">
                    {item.link ? (
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C84B70] hover:underline"
                      >
                        <span>View Link</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <span className="text-[11px] text-[#A98893]">
                        No link attached
                      </span>
                    )}

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingItem(item);
                          setIsWishModalOpen(true);
                        }}
                        className="rounded-full p-2 text-[#7B5864] hover:bg-rose-50 hover:text-[#2C1820] transition cursor-pointer"
                        aria-label="Edit wish"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteWish(item.id)}
                        className="rounded-full p-2 text-[#7B5864] hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
                        aria-label="Delete wish"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-rose-100/80 bg-white/50 py-6 px-4 text-center text-xs text-[#7B5864] flex items-center justify-center gap-4">
        <span>Made with endless love for your 23rd Birthday 🎂✨</span>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1 text-[#A22F54] hover:underline"
        >
          <Lock className="h-3 w-3" />
          Admin
        </Link>
      </footer>

      {/* Modals */}
      <WishModal
        key={editingItem ? editingItem.id : isWishModalOpen ? "new" : "closed"}
        isOpen={isWishModalOpen}
        editingItem={editingItem}
        onClose={() => {
          setIsWishModalOpen(false);
          setEditingItem(null);
        }}
        onSave={handleSaveWish}
      />

      <ShareModal
        isOpen={isShareModalOpen}
        recipientName={recipientName}
        wishes={wishes}
        onClose={() => setIsShareModalOpen(false)}
      />
    </div>
  );
}
