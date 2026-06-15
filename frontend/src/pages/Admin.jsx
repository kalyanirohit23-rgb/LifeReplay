import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api, API_URL } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Download, Users, BookHeart, MessagesSquare, Mail, ArrowLeft, Shield } from "lucide-react";

function StatPill({ icon: Icon, label, value, color = "#D4AF37" }) {
  return (
    <div className="bg-[#141311] border border-white/5 rounded-xl p-5">
      <Icon className="w-5 h-5 mb-3" style={{ color }} strokeWidth={1.5} />
      <div className="font-serif text-3xl">{value ?? "—"}</div>
      <div className="text-xs text-[#A3A09A] uppercase tracking-widest mt-1">{label}</div>
    </div>
  );
}

export default function Admin() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [entries, setEntries] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    if (!loading && (!user || !user.is_admin)) {
      navigate("/app");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (!user?.is_admin) return;
    (async () => {
      try {
        const [s, w] = await Promise.all([api.get("/admin/stats"), api.get("/admin/waitlist")]);
        setStats(s.data);
        setEntries(w.data.entries || []);
      } catch (e) {
        toast.error("Could not load admin data");
      } finally {
        setFetching(false);
      }
    })();
  }, [user]);

  const downloadCSV = async () => {
    const token = localStorage.getItem("lr_token");
    const res = await fetch(`${API_URL}/admin/waitlist/export`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      toast.error("Export failed");
      return;
    }
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `lifereplay-waitlist-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
    toast.success("CSV downloaded");
  };

  const filtered = filter
    ? entries.filter((e) => (e.email + " " + (e.name || "")).toLowerCase().includes(filter.toLowerCase()))
    : entries;

  if (loading || fetching) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0A0908]">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="px-6 lg:px-12 py-12 max-w-6xl">
      <Link to="/app" className="text-sm text-[#A3A09A] hover:text-[#F4F0EB] flex items-center gap-2 mb-6" data-testid="admin-back-link">
        <ArrowLeft className="w-4 h-4" /> Back to app
      </Link>

      <div className="flex items-center gap-3 mb-2">
        <Shield className="w-5 h-5 text-[#D4AF37]" />
        <span className="text-xs uppercase tracking-[0.25em] text-[#D4AF37]">Admin</span>
      </div>
      <h1 className="font-serif text-4xl mb-10">Operations</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
        <StatPill icon={Mail} label="Waitlist" value={stats?.waitlist} color="#D4AF37" />
        <StatPill icon={Users} label="Users" value={stats?.users} color="#8C9B86" />
        <StatPill icon={BookHeart} label="Memories" value={stats?.memories} color="#B85C38" />
        <StatPill icon={MessagesSquare} label="Conversations" value={stats?.chat_sessions} color="#F0C74A" />
      </div>

      <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between mb-5">
        <h2 className="font-serif text-2xl">Waitlist entries</h2>
        <div className="flex gap-2">
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter by email or name..."
            data-testid="admin-filter-input"
            className="bg-[#141311] border border-white/10 rounded-full px-4 py-2 text-sm w-full sm:w-72 focus:outline-none focus:border-[#D4AF37]/60"
          />
          <button
            onClick={downloadCSV}
            data-testid="admin-export-csv-button"
            className="inline-flex items-center gap-2 bg-[#D4AF37] text-[#0A0908] px-4 py-2 rounded-full text-sm font-medium hover:bg-[#F0C74A] glow-gold transition-all whitespace-nowrap"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="border border-dashed border-white/10 rounded-2xl p-12 text-center text-[#A3A09A]">
          {entries.length === 0 ? "No one on the waitlist yet." : "No entries match that filter."}
        </div>
      ) : (
        <div className="border border-white/5 rounded-2xl overflow-hidden bg-[#141311]">
          <div className="grid grid-cols-12 px-5 py-3 border-b border-white/5 text-[10px] uppercase tracking-widest text-[#7A7670]">
            <div className="col-span-1">#</div>
            <div className="col-span-4">Email</div>
            <div className="col-span-3">Name</div>
            <div className="col-span-2">Source</div>
            <div className="col-span-2 text-right">Joined</div>
          </div>
          <div className="max-h-[60vh] overflow-y-auto">
            {filtered.map((e) => (
              <div
                key={e.id}
                data-testid={`waitlist-entry-${e.position}`}
                className="grid grid-cols-12 px-5 py-3 border-b border-white/5 last:border-b-0 hover:bg-[#1F1D1A] transition-colors text-sm"
              >
                <div className="col-span-1 font-serif text-[#D4AF37]">#{e.position}</div>
                <div className="col-span-4 truncate text-[#F4F0EB]">{e.email}</div>
                <div className="col-span-3 truncate text-[#A3A09A]">{e.name || "—"}</div>
                <div className="col-span-2 text-[#7A7670] text-xs">{e.referrer || "—"}</div>
                <div className="col-span-2 text-right text-xs text-[#7A7670]">
                  {new Date(e.created_at).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
