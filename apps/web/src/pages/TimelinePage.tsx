import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import type { Memory } from "@lifereplay/shared";
import { api } from "../api/client";
import { MemoryCard } from "../components/MemoryCard";

const PAGE_SIZE = 12;

export function TimelinePage() {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sentinel = useRef<HTMLDivElement | null>(null);

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    setError(null);
    try {
      const page = await api.listMemories({
        cursor: cursor ?? undefined,
        limit: PAGE_SIZE,
      });
      setMemories((prev) => [...prev, ...page.items]);
      setCursor(page.nextCursor);
      setHasMore(page.nextCursor !== null);
    } catch {
      setError("Could not load memories.");
    } finally {
      setLoading(false);
    }
  }, [cursor, hasMore, loading]);

  // Initial load.
  useEffect(() => {
    void loadMore();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Infinite scroll via IntersectionObserver (phase 7).
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) void loadMore();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [loadMore]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900">Your timeline</h1>
        <Link
          to="/memories/new"
          className="rounded-md bg-brand-600 px-3 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          + New memory
        </Link>
      </div>

      {error && <p className="rounded-md bg-red-50 p-2 text-sm text-red-600">{error}</p>}

      {memories.length === 0 && !loading ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-slate-500">
          No memories yet. Create your first one!
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {memories.map((m) => (
            <MemoryCard key={m.id} memory={m} />
          ))}
        </div>
      )}

      <div ref={sentinel} className="h-10" />
      {loading && <p className="text-center text-sm text-slate-400">Loading…</p>}
    </div>
  );
}
