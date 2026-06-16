import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { BookHeart, Camera, MessagesSquare, Sparkles, Plus, ArrowRight, Mic } from "lucide-react";

const MOOD_COLOR = {
  joyful: "#F0C74A",
  peaceful: "#8C9B86",
  bittersweet: "#B85C38",
  nostalgic: "#D4AF37",
  proud: "#F0C74A",
  melancholic: "#7A7670",
  grateful: "#D4AF37",
};

function StatCard({ icon: Icon, label, value, hint, testId }) {
  return (
    <div
      data-testid={testId}
      className="bg-[#141311] border border-white/5 rounded-xl p-6 hover:border-[#D4AF37]/20 transition-all"
    >
      <div className="flex items-start justify-between mb-6">
        <Icon className="w-5 h-5 text-[#D4AF37]" strokeWidth={1.5} />
        <span className="text-[10px] uppercase tracking-widest text-[#7A7670]">{hint}</span>
      </div>
      <div className="font-serif text-4xl mb-1">{value}</div>
      <div className="text-sm text-[#A3A09A]">{label}</div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [s, m] = await Promise.all([api.get("/stats"), api.get("/memories")]);
        setStats(s.data);
        setMemories(m.data.slice(0, 6));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 5 ? "Still up" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="px-6 lg:px-12 py-12 max-w-6xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-3">{greeting}</p>
          <h1 className="font-serif text-4xl sm:text-5xl">
            Hello, <em className="text-[#D4AF37]">{user?.name?.split(" ")[0]}</em>
          </h1>
          <p className="text-[#A3A09A] mt-2">What did today give you?</p>
        </div>
        <Link
          to="/app/new"
          data-testid="dashboard-new-memory-cta"
          className="inline-flex items-center gap-2 bg-[#D4AF37] text-[#0A0908] px-5 py-3 rounded-full font-medium hover:bg-[#F0C74A] glow-gold transition-all"
        >
          <Plus className="w-4 h-4" /> New memory
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-[#141311] border border-white/5 rounded-xl p-6 h-36 animate-pulse" />
          ))
        ) : (
          <>
            <StatCard
              icon={BookHeart}
              value={stats?.total_memories ?? 0}
              label="Memories kept"
              hint="Total"
              testId="stat-memories"
            />
            <StatCard
              icon={Camera}
              value={stats?.photos_uploaded ?? 0}
              label="Photos attached"
              hint="Visual"
              testId="stat-photos"
            />
            <StatCard
              icon={MessagesSquare}
              value={stats?.ai_conversations ?? 0}
              label="AI conversations"
              hint="Replays"
              testId="stat-conversations"
            />
            <StatCard
              icon={Sparkles}
              value={Object.keys(stats?.mood_breakdown || {}).length}
              label="Moods explored"
              hint="Range"
              testId="stat-moods"
            />
          </>
        )}
      </div>

      {/* Recent memories */}
      <div className="flex items-end justify-between mb-6">
        <h2 className="font-serif text-2xl">Recent moments</h2>
        <Link
          to="/app/timeline"
          data-testid="dashboard-view-timeline-link"
          className="text-sm text-[#A3A09A] hover:text-[#D4AF37] flex items-center gap-1 transition-colors"
        >
          View timeline <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {memories.length === 0 ? (
        <div className="border border-dashed border-white/10 rounded-2xl p-16 text-center bg-[#141311]/40">
          <Sparkles className="w-8 h-8 text-[#D4AF37] mx-auto mb-4" strokeWidth={1.5} />
          <h3 className="font-serif text-2xl mb-2">Your archive is quiet.</h3>
          <p className="text-[#A3A09A] mb-6">Write the first memory and the silence will lift.</p>
          <Link
            to="/app/new"
            data-testid="empty-state-new-memory"
            className="inline-flex items-center gap-2 bg-[#D4AF37] text-[#0A0908] px-5 py-3 rounded-full font-medium hover:bg-[#F0C74A] transition-all"
          >
            <Plus className="w-4 h-4" /> Write a memory
          </Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {memories.map((m) => (
            <Link
              key={m.id}
              to={`/app/memory/${m.id}`}
              data-testid={`recent-memory-${m.id}`}
              className="group bg-[#141311] border border-white/5 rounded-xl overflow-hidden hover:border-[#D4AF37]/30 hover:-translate-y-1 transition-all duration-300"
            >
              {m.photo_url && (
                <div className="aspect-video overflow-hidden bg-[#0A0908]">
                  <img
                    src={m.photo_url}
                    alt={m.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              )}
              <div className="p-5">
                <div className="flex items-center gap-2 text-xs text-[#7A7670] mb-2">
                  <span>{m.memory_date}</span>
                  <span>·</span>
                  <span className="capitalize" style={{ color: MOOD_COLOR[m.mood] || "#D4AF37" }}>
                    {m.mood}
                  </span>
                </div>
                <h3 className="font-serif text-xl mb-2 line-clamp-1 group-hover:text-[#D4AF37] transition-colors">
                  {m.title}
                </h3>
                <p className="text-sm text-[#A3A09A] line-clamp-3">{m.content}</p>
                {m.voice?.transcript && (
                  <div className="flex items-center gap-1.5 mt-2 text-[10px] text-[#D4AF37]/80 uppercase tracking-widest">
                    <Mic className="w-3 h-3" /> Voice note
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
