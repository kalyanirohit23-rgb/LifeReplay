import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { Plus, ImageIcon, Mic } from "lucide-react";

const MOOD_COLOR = {
  joyful: "#F0C74A",
  peaceful: "#8C9B86",
  bittersweet: "#B85C38",
  nostalgic: "#D4AF37",
  proud: "#F0C74A",
  melancholic: "#7A7670",
  grateful: "#D4AF37",
};

function groupByYear(memories) {
  const groups = {};
  for (const m of memories) {
    const y = (m.memory_date || "").slice(0, 4) || "Undated";
    if (!groups[y]) groups[y] = [];
    groups[y].push(m);
  }
  return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
}

export default function Timeline() {
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get("/memories");
        setMemories(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const groups = groupByYear(memories);

  return (
    <div className="px-6 lg:px-12 py-12 max-w-4xl">
      <div className="flex items-center justify-between mb-12">
        <div>
          <h1 className="font-serif text-4xl mb-1">Timeline</h1>
          <p className="text-[#A3A09A]">Your life in chapters.</p>
        </div>
        <Link
          to="/app/new"
          data-testid="timeline-new-memory-button"
          className="inline-flex items-center gap-2 bg-[#D4AF37] text-[#0A0908] px-4 py-2.5 rounded-full text-sm font-medium hover:bg-[#F0C74A] transition-all"
        >
          <Plus className="w-4 h-4" /> Add
        </Link>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-28 bg-[#141311] rounded-xl animate-pulse" />
          ))}
        </div>
      ) : memories.length === 0 ? (
        <div className="border border-dashed border-white/10 rounded-2xl p-16 text-center">
          <h3 className="font-serif text-2xl mb-2">Nothing here yet.</h3>
          <p className="text-[#A3A09A] mb-6">When you write your first memory, it will live here forever.</p>
          <Link
            to="/app/new"
            data-testid="timeline-empty-new-memory"
            className="inline-flex items-center gap-2 bg-[#D4AF37] text-[#0A0908] px-5 py-3 rounded-full font-medium hover:bg-[#F0C74A]"
          >
            <Plus className="w-4 h-4" /> Write first memory
          </Link>
        </div>
      ) : (
        <div className="space-y-16">
          {groups.map(([year, items]) => (
            <section key={year}>
              <div className="flex items-center gap-4 mb-8">
                <h2 className="font-serif text-3xl text-[#D4AF37]">{year}</h2>
                <div className="flex-1 h-px bg-white/10" />
                <span className="text-xs uppercase tracking-widest text-[#7A7670]">{items.length} {items.length === 1 ? "memory" : "memories"}</span>
              </div>
              <div className="relative pl-14 space-y-6">
                <div className="timeline-spine" />
                {items.map((m, idx) => (
                  <Link
                    key={m.id}
                    to={`/app/memory/${m.id}`}
                    data-testid={`timeline-item-${m.id}`}
                    className="relative block bg-[#141311] border border-white/5 rounded-xl p-6 hover:border-[#D4AF37]/30 hover:-translate-y-0.5 transition-all duration-300 group"
                    style={{ animationDelay: `${idx * 60}ms` }}
                  >
                    <span
                      className="absolute -left-[42px] top-7 w-3 h-3 rounded-full border-2"
                      style={{
                        background: MOOD_COLOR[m.mood] || "#D4AF37",
                        borderColor: "#0A0908",
                        boxShadow: `0 0 12px ${MOOD_COLOR[m.mood] || "#D4AF37"}`,
                      }}
                    />
                    <div className="flex items-start gap-5">
                      {m.photo_url ? (
                        <img src={m.photo_url} alt="" className="w-20 h-20 rounded-lg object-cover border border-white/5 shrink-0" />
                      ) : (
                        <div className="w-20 h-20 rounded-lg bg-[#0A0908] border border-white/5 shrink-0 flex items-center justify-center">
                          <ImageIcon className="w-5 h-5 text-[#3a3631]" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 text-xs text-[#7A7670] mb-1.5">
                          <span>{m.memory_date}</span>
                          <span>·</span>
                          <span className="capitalize" style={{ color: MOOD_COLOR[m.mood] || "#D4AF37" }}>
                            {m.mood}
                          </span>
                        </div>
                        <h3 className="font-serif text-xl mb-1.5 group-hover:text-[#D4AF37] transition-colors">{m.title}</h3>
                        <p className="text-sm text-[#A3A09A] line-clamp-2">{m.content}</p>
                        {m.tags?.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-3">
                            {m.tags.slice(0, 4).map((t) => (
                              <span key={t} className="text-[10px] px-2 py-0.5 rounded-full bg-[#1F1D1A] text-[#A3A09A] border border-white/5">
                                {t}
                              </span>
                            ))}
                            {m.voice?.transcript && (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/30 flex items-center gap-1">
                                <Mic className="w-2.5 h-2.5" /> voice
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
