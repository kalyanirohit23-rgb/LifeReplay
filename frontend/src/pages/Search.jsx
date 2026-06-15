import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { Search as SearchIcon, ImageIcon } from "lucide-react";

const MOOD_COLOR = {
  joyful: "#F0C74A",
  peaceful: "#8C9B86",
  bittersweet: "#B85C38",
  nostalgic: "#D4AF37",
  proud: "#F0C74A",
  melancholic: "#7A7670",
  grateful: "#D4AF37",
};

export default function Search() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    try {
      const { data } = await api.post("/search", { query });
      setResults(data);
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="px-6 lg:px-12 py-12 max-w-4xl">
      <h1 className="font-serif text-4xl mb-2">Search</h1>
      <p className="text-[#A3A09A] mb-8">By word, person, place, or feeling.</p>

      <form onSubmit={submit} className="relative mb-10" data-testid="search-form">
        <SearchIcon className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A7670]" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Try 'mother' or 'paris' or 'rain'..."
          data-testid="search-input"
          className="w-full bg-[#141311] border border-white/10 rounded-full pl-12 pr-6 py-4 text-lg focus:outline-none focus:border-[#D4AF37]/60 transition-colors"
        />
      </form>

      {searching && <div className="spinner" />}

      {results && !searching && (
        <div data-testid="search-results">
          <p className="text-xs uppercase tracking-widest text-[#7A7670] mb-4">
            {results.length} {results.length === 1 ? "match" : "matches"}
          </p>
          {results.length === 0 ? (
            <p className="text-[#A3A09A] text-center py-12">Nothing found. Try another word.</p>
          ) : (
            <div className="space-y-3">
              {results.map((m) => (
                <Link
                  key={m.id}
                  to={`/app/memory/${m.id}`}
                  data-testid={`search-result-${m.id}`}
                  className="flex gap-4 p-5 bg-[#141311] border border-white/5 rounded-xl hover:border-[#D4AF37]/30 transition-all group"
                >
                  {m.photo_url ? (
                    <img src={m.photo_url} alt="" className="w-16 h-16 rounded-lg object-cover shrink-0" />
                  ) : (
                    <div className="w-16 h-16 rounded-lg bg-[#0A0908] flex items-center justify-center shrink-0 border border-white/5">
                      <ImageIcon className="w-4 h-4 text-[#3a3631]" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs text-[#7A7670] mb-1">
                      <span>{m.memory_date}</span>
                      <span>·</span>
                      <span className="capitalize" style={{ color: MOOD_COLOR[m.mood] || "#D4AF37" }}>{m.mood}</span>
                    </div>
                    <h3 className="font-serif text-lg group-hover:text-[#D4AF37] transition-colors line-clamp-1">{m.title}</h3>
                    <p className="text-sm text-[#A3A09A] line-clamp-2">{m.content}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
