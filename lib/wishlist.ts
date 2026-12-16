export type WishCategory =
  | "fashion"
  | "beauty"
  | "jewelry"
  | "experiences"
  | "tech"
  | "cozy"
  | "surprise";

export type WishPriority = "dream" | "love" | "cute";

export interface WishItem {
  id: string;
  title: string;
  category: WishCategory;
  priority: WishPriority;
  price?: string;
  link?: string;
  notes?: string;
  starred?: boolean;
  purchased?: boolean;
  adminNote?: string;
  createdAt: number;
}

export interface SharedPayload {
  name: string;
  wishes: WishItem[];
}

export function createWishItem(
  data: Omit<WishItem, "id" | "createdAt">
): WishItem {
  return {
    ...data,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: Date.now(),
  };
}

export const CATEGORIES: Record<
  WishCategory,
  { label: string; emoji: string; gradient: string; pill: string }
> = {
  fashion: {
    label: "Fashion & Bags",
    emoji: "👗",
    gradient: "from-rose-100 via-pink-50 to-amber-50",
    pill: "bg-rose-100/80 text-rose-800 border-rose-200",
  },
  beauty: {
    label: "Beauty & Glow",
    emoji: "💄",
    gradient: "from-fuchsia-100 via-rose-50 to-pink-50",
    pill: "bg-fuchsia-100/80 text-fuchsia-800 border-fuchsia-200",
  },
  jewelry: {
    label: "Jewelry",
    emoji: "💍",
    gradient: "from-amber-100 via-yellow-50 to-rose-50",
    pill: "bg-amber-100/80 text-amber-800 border-amber-200",
  },
  experiences: {
    label: "Dates & Trips",
    emoji: "🥂",
    gradient: "from-pink-100 via-rose-50 to-orange-50",
    pill: "bg-pink-100/80 text-pink-800 border-pink-200",
  },
  tech: {
    label: "Tech & Gadgets",
    emoji: "🎧",
    gradient: "from-violet-100 via-purple-50 to-pink-50",
    pill: "bg-violet-100/80 text-violet-800 border-violet-200",
  },
  cozy: {
    label: "Cozy & Room",
    emoji: "🕯️",
    gradient: "from-orange-100 via-amber-50 to-rose-50",
    pill: "bg-orange-100/80 text-orange-800 border-orange-200",
  },
  surprise: {
    label: "Surprise Me",
    emoji: "🎁",
    gradient: "from-red-100 via-rose-50 to-amber-50",
    pill: "bg-red-100/80 text-red-800 border-red-200",
  },
};

export const PRIORITIES: Record<
  WishPriority,
  { label: string; badge: string; short: string }
> = {
  dream: {
    label: "Dream Gift ✨",
    badge: "bg-gradient-to-r from-[#C84B70] to-[#D49B4B] text-white",
    short: "✨ Dream",
  },
  love: {
    label: "Really Want 💕",
    badge: "bg-[#FCE4EC] text-[#A22F54] border border-[#F4B8CA]",
    short: "💕 Really Want",
  },
  cute: {
    label: "Cute Idea 🌸",
    badge: "bg-[#FFF5E6] text-[#9A6522] border border-[#F2D5A7]",
    short: "🌸 Cute Idea",
  },
};

export const INSPIRATION_IDEAS: Omit<WishItem, "id" | "createdAt">[] = [
  {
    title: "Signature Perfume Bottle",
    category: "beauty",
    priority: "dream",
    notes: "Something floral, warm, and long-lasting",
  },
  {
    title: "Sunset Candlelit Dinner Date",
    category: "experiences",
    priority: "love",
    notes: "Just the two of us dressed up fancy",
  },
  {
    title: "Dainty Gold Necklace or Bracelet",
    category: "jewelry",
    priority: "dream",
    notes: "Minimalist everyday piece",
  },
  {
    title: "Spa & Relaxing Massage Day",
    category: "experiences",
    priority: "love",
    notes: "Full pamper session for my 23rd",
  },
  {
    title: "Cute Mini Shoulder Bag",
    category: "fashion",
    priority: "love",
    notes: "Neutral cream, blush, or classic black",
  },
  {
    title: "Satin Pajama Set & Scented Candle",
    category: "cozy",
    priority: "cute",
    notes: "Cozy night-in vibes",
  },
  {
    title: "Instant Polaroid Camera + Film",
    category: "tech",
    priority: "love",
    notes: "To capture our 23rd year memories",
  },
  {
    title: "Giant Bouquet + Handwritten Letter",
    category: "surprise",
    priority: "dream",
    notes: "Never goes out of style",
  },
];

export function encodeWishlistToParam(payload: SharedPayload): string {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeWishlistFromParam(param: string): SharedPayload | null {
  try {
    const base64 = param.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as SharedPayload;
    if (!parsed || !Array.isArray(parsed.wishes)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function formatWishlistMessage(name: string, wishes: WishItem[]): string {
  const header = `🎀 *${name || "My"} 23rd Birthday Wishlist* 🎂✨\nHere's everything I added to my list:\n`;
  if (wishes.length === 0) {
    return `${header}\n(Nothing added yet!)`;
  }

  const lines = wishes.map((item, idx) => {
    const cat = CATEGORIES[item.category];
    const prio = PRIORITIES[item.priority];
    const parts = [
      `${idx + 1}. ${cat.emoji} *${item.title}* (${prio.short})`,
    ];
    if (item.price?.trim()) parts.push(`   💰 Budget/Price: ${item.price.trim()}`);
    if (item.notes?.trim()) parts.push(`   📝 Note: ${item.notes.trim()}`);
    if (item.link?.trim()) parts.push(`   🔗 Link: ${item.link.trim()}`);
    return parts.join("\n");
  });

  return `${header}\n${lines.join("\n\n")}\n\nMade with love for Chapter 23 💕`;
}
