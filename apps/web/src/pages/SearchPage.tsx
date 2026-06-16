import { useState, type FormEvent } from "react";
import type { SearchResult } from "@lifereplay/shared";
import { api } from "../api/client";
import { MemoryCard } from "../components/MemoryCard";

export function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searched, setSearched] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setBusy(true);
    setSearched(true);
    try {
      const res = await api.searchMemories(query.trim());
      setResults(res.items);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-900">Semantic search</h1>
      <p className="text-sm text-slate-500">
        Ask in natural language — e.g. “summer trips with family” or “graduation”.
      </p>
      <form onSubmit={onSubmit} className="flex gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search your memories…"
          className="flex-1 rounded-md border border-slate-300 px-3 py-2"
        />
        <button
          type="submit"
          disabled={busy}
          className="rounded-md bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {busy ? "Searching…" : "Search"}
        </button>
      </form>

      {searched && !busy && results.length === 0 && (
        <p className="text-slate-500">No matching memories found.</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {results.map((r) => (
          <div key={r.memory.id} className="relative">
            <span className="absolute right-2 top-2 z-10 rounded-full bg-slate-900/70 px-2 py-0.5 text-xs text-white">
              {(r.score * 100).toFixed(0)}%
            </span>
            <MemoryCard memory={r.memory} />
          </div>
        ))}
      </div>
    </div>
  );
}
