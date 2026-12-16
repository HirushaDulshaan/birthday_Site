import { promises as fs } from "fs";
import path from "path";
import { getSupabaseServerClient } from "@/lib/supabase";
import { WishCategory, WishItem, WishPriority } from "@/lib/wishlist";

export interface WishlistStore {
  name: string;
  wishes: WishItem[];
}

interface WishRow {
  id: string;
  title: string;
  category: string;
  priority: string;
  price: string | null;
  link: string | null;
  notes: string | null;
  starred: boolean;
  purchased: boolean;
  admin_note: string | null;
  created_at: number;
}

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "wishes.json");

const DEFAULT_STORE: WishlistStore = {
  name: "My Love",
  wishes: [],
};

function mapRowToWishItem(row: WishRow): WishItem {
  return {
    id: row.id,
    title: row.title,
    category: row.category as WishCategory,
    priority: row.priority as WishPriority,
    price: row.price ?? undefined,
    link: row.link ?? undefined,
    notes: row.notes ?? undefined,
    starred: Boolean(row.starred),
    purchased: Boolean(row.purchased),
    adminNote: row.admin_note ?? undefined,
    createdAt: Number(row.created_at),
  };
}

async function ensureDataFile(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.writeFile(DATA_FILE, JSON.stringify(DEFAULT_STORE, null, 2), "utf8");
  }
}

async function readLocalStore(): Promise<WishlistStore> {
  try {
    await ensureDataFile();
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<WishlistStore>;
    return {
      name: typeof parsed.name === "string" && parsed.name.trim() ? parsed.name : "My Love",
      wishes: Array.isArray(parsed.wishes) ? parsed.wishes : [],
    };
  } catch {
    return { ...DEFAULT_STORE };
  }
}

async function writeLocalStore(store: WishlistStore): Promise<void> {
  await ensureDataFile();
  await fs.writeFile(DATA_FILE, JSON.stringify(store, null, 2), "utf8");
}

export async function getWishlistData(): Promise<WishlistStore> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const [{ data: settings }, { data: rows, error }] = await Promise.all([
      supabase
        .from("wishlist_settings")
        .select("recipient_name")
        .eq("id", "default")
        .maybeSingle(),
      supabase
        .from("wishes")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

    if (!error && Array.isArray(rows)) {
      return {
        name: settings?.recipient_name?.trim() || "My Love",
        wishes: (rows as WishRow[]).map(mapRowToWishItem),
      };
    }
  }

  return readLocalStore();
}

export async function saveRecipientName(name: string): Promise<string> {
  const cleanName = name.trim() || "My Love";
  const supabase = getSupabaseServerClient();

  if (supabase) {
    const { error } = await supabase.from("wishlist_settings").upsert(
      {
        id: "default",
        recipient_name: cleanName,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );
    if (!error) return cleanName;
  }

  const store = await readLocalStore();
  store.name = cleanName;
  await writeLocalStore(store);
  return cleanName;
}

export async function insertWish(item: WishItem): Promise<WishItem> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("wishes")
      .insert({
        id: item.id,
        title: item.title,
        category: item.category,
        priority: item.priority,
        price: item.price ?? null,
        link: item.link ?? null,
        notes: item.notes ?? null,
        starred: Boolean(item.starred),
        purchased: Boolean(item.purchased),
        admin_note: item.adminNote ?? null,
        created_at: item.createdAt,
      })
      .select()
      .single();

    if (!error && data) {
      return mapRowToWishItem(data as WishRow);
    }
  }

  const store = await readLocalStore();
  store.wishes = [item, ...store.wishes];
  await writeLocalStore(store);
  return item;
}

export async function updateWishItem(
  id: string,
  updates: Partial<WishItem>,
  allowAdminFields: boolean
): Promise<WishItem | null> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const patch: Record<string, unknown> = {};
    if (typeof updates.title === "string" && updates.title.trim()) {
      patch.title = updates.title.trim();
    }
    if (updates.category) patch.category = updates.category;
    if (updates.priority) patch.priority = updates.priority;
    if (updates.price !== undefined) patch.price = updates.price?.trim() || null;
    if (updates.link !== undefined) patch.link = updates.link?.trim() || null;
    if (updates.notes !== undefined) patch.notes = updates.notes?.trim() || null;
    if (typeof updates.starred === "boolean") patch.starred = updates.starred;
    if (allowAdminFields && typeof updates.purchased === "boolean") {
      patch.purchased = updates.purchased;
    }
    if (allowAdminFields && updates.adminNote !== undefined) {
      patch.admin_note = updates.adminNote?.trim() || null;
    }

    const { data, error } = await supabase
      .from("wishes")
      .update(patch)
      .eq("id", id)
      .select()
      .maybeSingle();

    if (!error) {
      return data ? mapRowToWishItem(data as WishRow) : null;
    }
  }

  const store = await readLocalStore();
  const idx = store.wishes.findIndex((w) => w.id === id);
  if (idx === -1) return null;

  const existing = store.wishes[idx];
  const updated: WishItem = {
    ...existing,
    title:
      typeof updates.title === "string" && updates.title.trim()
        ? updates.title.trim()
        : existing.title,
    category: updates.category ?? existing.category,
    priority: updates.priority ?? existing.priority,
    price:
      updates.price !== undefined
        ? updates.price?.trim() || undefined
        : existing.price,
    link:
      updates.link !== undefined
        ? updates.link?.trim() || undefined
        : existing.link,
    notes:
      updates.notes !== undefined
        ? updates.notes?.trim() || undefined
        : existing.notes,
    starred:
      typeof updates.starred === "boolean" ? updates.starred : existing.starred,
    purchased:
      allowAdminFields && typeof updates.purchased === "boolean"
        ? updates.purchased
        : existing.purchased,
    adminNote:
      allowAdminFields && updates.adminNote !== undefined
        ? updates.adminNote?.trim() || undefined
        : existing.adminNote,
  };

  store.wishes[idx] = updated;
  await writeLocalStore(store);
  return updated;
}

export async function removeWishItem(id: string): Promise<boolean> {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    const { error } = await supabase.from("wishes").delete().eq("id", id);
    if (!error) return true;
  }

  const store = await readLocalStore();
  const before = store.wishes.length;
  store.wishes = store.wishes.filter((w) => w.id !== id);
  if (store.wishes.length === before) return false;
  await writeLocalStore(store);
  return true;
}
