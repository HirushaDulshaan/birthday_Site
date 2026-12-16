"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Lock,
  LogOut,
  RefreshCw,
  CheckCircle2,
  Circle,
  ExternalLink,
  Trash2,
  ArrowLeft,
  Gift,
  Sparkles,
  Save,
} from "lucide-react";
import { CATEGORIES, PRIORITIES, WishItem } from "@/lib/wishlist";

type StatusFilter = "all" | "pending" | "purchased";

export default function AdminDashboardPage() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [recipientName, setRecipientName] = useState("My Love");
  const [wishes, setWishes] = useState<WishItem[]>([]);
  const [loadingWishes, setLoadingWishes] = useState(false);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savingNoteId, setSavingNoteId] = useState<string | null>(null);

  const fetchAdminWishes = useCallback(async () => {
    setLoadingWishes(true);
    try {
      const res = await fetch("/api/wishes?admin=1", { cache: "no-store" });
      if (res.status === 401) {
        setAuthenticated(false);
        setLoadingWishes(false);
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as {
          name?: string;
          wishes?: WishItem[];
        };
        if (data.name) setRecipientName(data.name);
        if (Array.isArray(data.wishes)) {
          setWishes(data.wishes);
          const drafts: Record<string, string> = {};
          for (const w of data.wishes) {
            drafts[w.id] = w.adminNote ?? "";
          }
          setNoteDrafts(drafts);
        }
      }
    } finally {
      setLoadingWishes(false);
    }
  }, []);

  useEffect(() => {
    async function checkSession() {
      try {
        const res = await fetch("/api/admin/session", { cache: "no-store" });
        const data = (await res.json()) as { authenticated?: boolean };
        if (data.authenticated) {
          setAuthenticated(true);
          await fetchAdminWishes();
        }
      } finally {
        setCheckingAuth(false);
      }
    }
    checkSession();
  }, [fetchAdminWishes]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setLoginError(data.error || "Wrong password");
        return;
      }
      setAuthenticated(true);
      setPassword("");
      await fetchAdminWishes();
    } catch {
      setLoginError("Could not connect to server.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
    setWishes([]);
  };

  const handleTogglePurchased = async (item: WishItem) => {
    const nextVal = !item.purchased;
    setWishes((prev) =>
      prev.map((w) => (w.id === item.id ? { ...w, purchased: nextVal } : w))
    );
    await fetch("/api/wishes", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, updates: { purchased: nextVal } }),
    });
  };

  const handleSaveAdminNote = async (id: string) => {
    setSavingNoteId(id);
    const note = noteDrafts[id] ?? "";
    setWishes((prev) =>
      prev.map((w) =>
        w.id === id ? { ...w, adminNote: note.trim() || undefined } : w
      )
    );
    await fetch("/api/wishes", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, updates: { adminNote: note } }),
    });
    setSavingNoteId(null);
  };

  const handleDelete = async (id: string) => {
    setWishes((prev) => prev.filter((w) => w.id !== id));
    await fetch(`/api/wishes?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  };

  const filteredWishes = useMemo(() => {
    return wishes.filter((w) => {
      if (statusFilter === "purchased") return Boolean(w.purchased);
      if (statusFilter === "pending") return !w.purchased;
      return true;
    });
  }, [wishes, statusFilter]);

  const boughtCount = useMemo(
    () => wishes.filter((w) => w.purchased).length,
    [wishes]
  );
  const dreamCount = useMemo(
    () => wishes.filter((w) => w.priority === "dream").length,
    [wishes]
  );

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFF9FA]">
        <div className="text-sm font-medium text-[#7B5864] animate-pulse">
          Loading Admin Dashboard...
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFF9FA] p-4 relative overflow-hidden">
        <div className="pointer-events-none fixed inset-0 -z-10">
          <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-rose-200/45 blur-3xl" />
          <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-amber-100/60 blur-3xl" />
        </div>

        <div className="w-full max-w-md glass-card rounded-3xl p-8 space-y-6 animate-fade-in-up">
          <div className="text-center space-y-2">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FCE4EC] to-[#FFF3E0] text-[#C84B70] border border-rose-200">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="font-editorial text-3xl font-semibold text-[#2C1820]">
              Boyfriend Admin Login
            </h1>
            <p className="text-xs text-[#7B5864]">
              Enter your secret password to view everything she added for her
              23rd birthday.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#7B5864] mb-1.5">
                Admin Password
              </label>
              <input
                type="password"
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password..."
                className="w-full rounded-2xl border border-rose-200 bg-white px-4 py-3 text-sm text-[#2C1820] focus:border-[#C84B70] focus:outline-none focus:ring-4 focus:ring-rose-100"
              />
            </div>

            {loginError && (
              <p className="text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-full bg-gradient-to-r from-[#C84B70] to-[#D4825A] py-3 text-sm font-semibold text-white shadow-md hover:brightness-105 transition cursor-pointer disabled:opacity-60"
            >
              {loggingIn ? "Unlocking..." : "Open Wishlist Dashboard ✨"}
            </button>
          </form>

          <div className="text-center space-y-2 pt-2 border-t border-rose-100">
            <p className="text-[11px] text-[#9A7783]">
              Default password: <code className="font-mono font-semibold text-[#2C1820]">love23</code>{" "}
              (set <code className="font-mono">ADMIN_PASSWORD</code> in{" "}
              <code className="font-mono">.env.local</code> to change)
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A22F54] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Birthday Page
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFF9FA] pb-16">
      <header className="border-b border-rose-100 bg-white/80 backdrop-blur sticky top-0 z-30">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#6D4C57] hover:bg-rose-50 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Her Page
            </Link>
            <div>
              <h1 className="font-editorial text-2xl font-semibold text-[#2C1820]">
                {recipientName}&apos;s 23rd Wishes — Admin
              </h1>
              <p className="text-[11px] text-[#7B5864]">
                Private dashboard to track her gifts &amp; plan surprises
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchAdminWishes}
              disabled={loadingWishes}
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#2C1820] hover:bg-rose-50 transition cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingWishes ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#2C1820] px-4 py-2 text-xs font-semibold text-white hover:bg-[#462633] transition cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Log Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 pt-8 space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="glass-card rounded-2xl p-4">
            <div className="text-xs font-medium text-[#7B5864]">Total Wishes</div>
            <div className="font-editorial text-3xl font-bold text-[#2C1820] mt-1">
              {wishes.length}
            </div>
          </div>
          <div className="glass-card rounded-2xl p-4">
            <div className="text-xs font-medium text-[#7B5864]">Dream Gifts ✨</div>
            <div className="font-editorial text-3xl font-bold text-[#C84B70] mt-1">
              {dreamCount}
            </div>
          </div>
          <div className="glass-card rounded-2xl p-4">
            <div className="text-xs font-medium text-[#7B5864]">Bought / Planned</div>
            <div className="font-editorial text-3xl font-bold text-emerald-700 mt-1">
              {boughtCount}
            </div>
          </div>
          <div className="glass-card rounded-2xl p-4">
            <div className="text-xs font-medium text-[#7B5864]">Still To Get</div>
            <div className="font-editorial text-3xl font-bold text-[#C58A3A] mt-1">
              {wishes.length - boughtCount}
            </div>
          </div>
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2">
          {(
            [
              { key: "all", label: `All (${wishes.length})` },
              { key: "pending", label: `To Get (${wishes.length - boughtCount})` },
              { key: "purchased", label: `Bought / Planned (${boughtCount})` },
            ] as { key: StatusFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                statusFilter === tab.key
                  ? "bg-[#2C1820] text-white"
                  : "bg-white border border-rose-200 text-[#6D4C57] hover:bg-rose-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Wishes List */}
        {filteredWishes.length === 0 ? (
          <div className="glass-card rounded-3xl p-12 text-center">
            <Gift className="h-8 w-8 text-[#C84B70] mx-auto mb-3" />
            <h2 className="font-editorial text-2xl font-semibold text-[#2C1820]">
              No wishes here yet
            </h2>
            <p className="text-xs text-[#7B5864] mt-1">
              Once she adds items on the main page, they will appear right here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredWishes.map((item) => {
              const cat = CATEGORIES[item.category];
              const prio = PRIORITIES[item.priority];
              return (
                <article
                  key={item.id}
                  className={`glass-card rounded-3xl p-5 space-y-4 border transition ${
                    item.purchased
                      ? "border-emerald-300 bg-emerald-50/30"
                      : "border-rose-200/80"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${cat.pill}`}
                        >
                          {cat.emoji} {cat.label}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${prio.badge}`}
                        >
                          {prio.label}
                        </span>
                        {item.starred && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#A22F54]">
                            <Sparkles className="h-3 w-3" /> Top Favorite
                          </span>
                        )}
                      </div>
                      <h3 className="font-editorial text-2xl font-semibold text-[#2C1820]">
                        {item.title}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleTogglePurchased(item)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer shrink-0 ${
                        item.purchased
                          ? "bg-emerald-600 text-white shadow-sm"
                          : "bg-white border border-rose-200 text-[#6D4C57] hover:bg-emerald-50 hover:text-emerald-700"
                      }`}
                    >
                      {item.purchased ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Bought
                        </>
                      ) : (
                        <>
                          <Circle className="h-3.5 w-3.5" />
                          Mark Bought
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#6D4C57]">
                    {item.price && (
                      <span className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 font-semibold text-amber-800">
                        Budget: {item.price}
                      </span>
                    )}
                    {item.link && (
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#C84B70] hover:underline"
                      >
                        Open Product Link
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <span className="text-[11px] text-[#9A7783]">
                      Added {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  {item.notes && (
                    <div className="rounded-2xl bg-rose-50/50 border border-rose-100 p-3 text-xs text-[#4B323B]">
                      <strong className="text-[#A22F54]">Her note:</strong>{" "}
                      {item.notes}
                    </div>
                  )}

                  {/* Private Boyfriend Note */}
                  <div className="pt-2 border-t border-rose-100 flex items-center gap-2">
                    <input
                      type="text"
                      value={noteDrafts[item.id] ?? ""}
                      onChange={(e) =>
                        setNoteDrafts((prev) => ({
                          ...prev,
                          [item.id]: e.target.value,
                        }))
                      }
                      placeholder="Private note for you (hidden from her)..."
                      className="flex-1 rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs text-[#2C1820] placeholder:text-[#B99AA5] focus:border-[#C84B70] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveAdminNote(item.id)}
                      disabled={savingNoteId === item.id}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#2C1820] px-3 py-2 text-xs font-semibold text-white hover:bg-[#462633] transition cursor-pointer"
                    >
                      <Save className="h-3.5 w-3.5" />
                      {savingNoteId === item.id ? "..." : "Save"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="rounded-xl p-2 text-[#7B5864] hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
                      aria-label="Delete wish"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
