import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  getWishlistData,
  insertWish,
  removeWishItem,
  saveRecipientName,
  updateWishItem,
} from "@/lib/storage";
import {
  CATEGORIES,
  PRIORITIES,
  WishCategory,
  WishItem,
  WishPriority,
  createWishItem,
} from "@/lib/wishlist";

function sanitizePublicWish(item: WishItem): WishItem {
  const { purchased, adminNote, ...rest } = item;
  void purchased;
  void adminNote;
  return rest;
}

export async function GET(req: NextRequest) {
  const wantAdmin = req.nextUrl.searchParams.get("admin") === "1";
  const isAdmin = wantAdmin ? await isAdminAuthenticated() : false;

  if (wantAdmin && !isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const store = await getWishlistData();
  return NextResponse.json({
    name: store.name,
    wishes: isAdmin ? store.wishes : store.wishes.map(sanitizePublicWish),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<WishItem>;
    const title = typeof body.title === "string" ? body.title.trim() : "";

    if (!title) {
      return NextResponse.json(
        { error: "Wish title is required" },
        { status: 400 }
      );
    }

    const category: WishCategory =
      body.category && body.category in CATEGORIES ? body.category : "surprise";
    const priority: WishPriority =
      body.priority && body.priority in PRIORITIES ? body.priority : "dream";

    const newItem = createWishItem({
      title,
      category,
      priority,
      price: typeof body.price === "string" ? body.price.trim() || undefined : undefined,
      link: typeof body.link === "string" ? body.link.trim() || undefined : undefined,
      notes: typeof body.notes === "string" ? body.notes.trim() || undefined : undefined,
      starred: Boolean(body.starred),
    });

    const saved = await insertWish(newItem);
    return NextResponse.json({ item: sanitizePublicWish(saved) }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      name?: string;
      id?: string;
      updates?: Partial<WishItem>;
    };

    if (typeof body.name === "string") {
      const name = await saveRecipientName(body.name);
      return NextResponse.json({ name });
    }

    if (!body.id || !body.updates) {
      return NextResponse.json(
        { error: "Missing wish id or updates" },
        { status: 400 }
      );
    }

    const isAdmin = await isAdminAuthenticated();
    const u = body.updates;
    const sanitizedUpdates: Partial<WishItem> = {
      title: typeof u.title === "string" ? u.title : undefined,
      category:
        u.category && u.category in CATEGORIES ? u.category : undefined,
      priority:
        u.priority && u.priority in PRIORITIES ? u.priority : undefined,
      price: u.price,
      link: u.link,
      notes: u.notes,
      starred: typeof u.starred === "boolean" ? u.starred : undefined,
      purchased: isAdmin ? u.purchased : undefined,
      adminNote: isAdmin ? u.adminNote : undefined,
    };

    const updated = await updateWishItem(body.id, sanitizedUpdates, isAdmin);
    if (!updated) {
      return NextResponse.json({ error: "Wish not found" }, { status: 404 });
    }

    return NextResponse.json({
      item: isAdmin ? updated : sanitizePublicWish(updated),
    });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing wish id" }, { status: 400 });
    }

    const ok = await removeWishItem(id);
    if (!ok) {
      return NextResponse.json({ error: "Wish not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
