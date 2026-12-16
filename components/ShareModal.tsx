"use client";

import React, { useMemo, useState } from "react";
import { X, Copy, Check, Link2, MessageCircle, Heart } from "lucide-react";
import {
  WishItem,
  encodeWishlistToParam,
  formatWishlistMessage,
} from "@/lib/wishlist";

interface ShareModalProps {
  isOpen: boolean;
  recipientName: string;
  wishes: WishItem[];
  onClose: () => void;
}

export default function ShareModal({
  isOpen,
  recipientName,
  wishes,
  onClose,
}: ShareModalProps) {
  const [copiedType, setCopiedType] = useState<"link" | "text" | null>(null);

  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    const encoded = encodeWishlistToParam({
      name: recipientName,
      wishes,
    });
    const base = `${window.location.origin}${window.location.pathname}`;
    return `${base}?list=${encoded}`;
  }, [recipientName, wishes]);

  const messageText = useMemo(
    () => formatWishlistMessage(recipientName, wishes),
    [recipientName, wishes]
  );

  if (!isOpen) return null;

  const copyToClipboard = async (value: string, type: "link" | "text") => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 2200);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `${messageText}\n\n🔗 Open my interactive list:\n${shareUrl}`
  )}`;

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
              <Heart className="h-4 w-4 fill-current" />
            </span>
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-[#2C1820]">
                Send Your List Back 💌
              </h2>
              <p className="text-xs text-[#7B5864]">
                {wishes.length} {wishes.length === 1 ? "wish" : "wishes"} ready
                to share for your 23rd!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-[#7B5864] hover:bg-white/70 hover:text-[#2C1820] transition cursor-pointer"
            aria-label="Close share modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          <div className="rounded-2xl border border-rose-100 bg-rose-50/40 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#7B5864]">
                <Link2 className="h-3.5 w-3.5 text-[#C84B70]" />
                Interactive Wishlist Link
              </span>
              <button
                type="button"
                onClick={() => copyToClipboard(shareUrl, "link")}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#2C1820] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#442632] transition cursor-pointer"
              >
                {copiedType === "link" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-300" />
                    Copied Link!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy Link
                  </>
                )}
              </button>
            </div>
            <p className="text-xs text-[#7B5864]">
              Anyone who opens this link will see your exact 23rd birthday
              wishlist!
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#7B5864]">
                Formatted Message Preview
              </span>
              <button
                type="button"
                onClick={() => copyToClipboard(messageText, "text")}
                className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#A22F54] hover:bg-rose-50 transition cursor-pointer"
              >
                {copiedType === "text" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Copied Text!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy Message
                  </>
                )}
              </button>
            </div>
            <pre className="max-h-48 overflow-y-auto whitespace-pre-wrap rounded-2xl border border-rose-100 bg-white p-4 text-xs leading-relaxed text-[#4B323B] font-sans">
              {messageText}
            </pre>
          </div>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#25D366] to-[#1DA851] px-6 py-3 text-sm font-semibold text-white shadow-md hover:brightness-105 transition"
          >
            <MessageCircle className="h-4 w-4" />
            Send Directly on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
