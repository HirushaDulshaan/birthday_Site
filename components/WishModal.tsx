"use client";

import React, { useState } from "react";
import { X, Sparkles, Link as LinkIcon, Tag, FileText } from "lucide-react";
import {
  CATEGORIES,
  PRIORITIES,
  WishCategory,
  WishItem,
  WishPriority,
} from "@/lib/wishlist";

interface WishModalProps {
  isOpen: boolean;
  editingItem: WishItem | null;
  onClose: () => void;
  onSave: (data: Omit<WishItem, "id" | "createdAt">) => void;
}

export default function WishModal({
  isOpen,
  editingItem,
  onClose,
  onSave,
}: WishModalProps) {
  const [title, setTitle] = useState(() => editingItem?.title ?? "");
  const [category, setCategory] = useState<WishCategory>(
    () => editingItem?.category ?? "fashion"
  );
  const [priority, setPriority] = useState<WishPriority>(
    () => editingItem?.priority ?? "dream"
  );
  const [price, setPrice] = useState(() => editingItem?.price ?? "");
  const [link, setLink] = useState(() => editingItem?.link ?? "");
  const [notes, setNotes] = useState(() => editingItem?.notes ?? "");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    let normalizedLink = link.trim();
    if (
      normalizedLink &&
      !normalizedLink.startsWith("http://") &&
      !normalizedLink.startsWith("https://")
    ) {
      normalizedLink = `https://${normalizedLink}`;
    }

    onSave({
      title: title.trim(),
      category,
      priority,
      price: price.trim() || undefined,
      link: normalizedLink || undefined,
      notes: notes.trim() || undefined,
      starred: editingItem?.starred ?? false,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2C1820]/45 p-4 backdrop-blur-sm animate-fade-in-up"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-rose-200/80 bg-[#FFFDFD] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-[#FCE7EE] via-[#FFF4E8] to-[#F9E3EC] px-6 py-5 border-b border-rose-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-[#C84B70] shadow-sm">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#2C1820]">
                {editingItem ? "Edit Birthday Wish" : "Add a 23rd Birthday Wish"}
              </h2>
              <p className="text-xs text-[#7B5864]">
                Tell me exactly what would make your day unforgettable
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-[#7B5864] hover:bg-white/70 hover:text-[#2C1820] transition cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-5 max-h-[80vh] overflow-y-auto"
        >
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#7B5864] mb-1.5">
              What do you wish for? *
            </label>
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Dior Lip Glow Oil, Sunset Dinner, Gold Bracelet..."
              className="w-full rounded-2xl border border-rose-200 bg-white px-4 py-3 text-sm text-[#2C1820] placeholder:text-[#B99AA5] focus:border-[#C84B70] focus:outline-none focus:ring-4 focus:ring-rose-100 transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#7B5864] mb-2">
              Category
            </label>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(CATEGORIES) as WishCategory[]).map((key) => {
                const cat = CATEGORIES[key];
                const active = category === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setCategory(key)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium border transition cursor-pointer ${
                      active
                        ? "bg-[#2C1820] text-white border-[#2C1820] shadow-sm"
                        : "bg-white text-[#5C3D47] border-rose-200 hover:border-rose-300 hover:bg-rose-50/50"
                    }`}
                  >
                    <span>{cat.emoji}</span>
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#7B5864] mb-2">
              How much do you want this?
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(PRIORITIES) as WishPriority[]).map((key) => {
                const p = PRIORITIES[key];
                const active = priority === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setPriority(key)}
                    className={`rounded-2xl px-3 py-2.5 text-xs font-semibold border transition cursor-pointer ${
                      active
                        ? "border-[#C84B70] bg-[#FFF0F5] text-[#A22F54] ring-2 ring-rose-200"
                        : "border-rose-100 bg-white text-[#6D4C57] hover:bg-rose-50/40"
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#7B5864] mb-1.5">
                <Tag className="h-3.5 w-3.5" />
                Price / Budget (Optional)
              </label>
              <input
                type="text"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g., $65 or LKR 12,000"
                className="w-full rounded-2xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm text-[#2C1820] placeholder:text-[#B99AA5] focus:border-[#C84B70] focus:outline-none focus:ring-4 focus:ring-rose-100 transition"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#7B5864] mb-1.5">
                <LinkIcon className="h-3.5 w-3.5" />
                Product Link (Optional)
              </label>
              <input
                type="text"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-2xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm text-[#2C1820] placeholder:text-[#B99AA5] focus:border-[#C84B70] focus:outline-none focus:ring-4 focus:ring-rose-100 transition"
              />
            </div>
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#7B5864] mb-1.5">
              <FileText className="h-3.5 w-3.5" />
              Color, Size, Shade or Special Note (Optional)
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Size M, Rose Pink shade, or where to find it..."
              className="w-full rounded-2xl border border-rose-200 bg-white px-4 py-2.5 text-sm text-[#2C1820] placeholder:text-[#B99AA5] focus:border-[#C84B70] focus:outline-none focus:ring-4 focus:ring-rose-100 transition resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-5 py-2.5 text-sm font-medium text-[#7B5864] hover:bg-rose-50 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-gradient-to-r from-[#C84B70] to-[#D4825A] px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-rose-200 hover:shadow-lg hover:brightness-105 active:scale-[0.98] transition cursor-pointer"
            >
              {editingItem ? "Save Changes ✨" : "Add to My Wishlist 💕"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
