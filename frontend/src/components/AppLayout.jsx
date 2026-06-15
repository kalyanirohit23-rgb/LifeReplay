import { Outlet, NavLink, Link, useNavigate } from "react-router-dom";
import { Home, BookOpen, Plus, MessagesSquare, Search, LogOut, Shield } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const NAV = [
  { to: "/app", label: "Dashboard", icon: Home, testId: "nav-dashboard", end: true },
  { to: "/app/timeline", label: "Timeline", icon: BookOpen, testId: "nav-timeline" },
  { to: "/app/new", label: "New memory", icon: Plus, testId: "nav-new" },
  { to: "/app/chat", label: "Ask your life", icon: MessagesSquare, testId: "nav-chat" },
  { to: "/app/search", label: "Search", icon: Search, testId: "nav-search" },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const fullNav = user?.is_admin
    ? [...NAV, { to: "/app/admin", label: "Admin", icon: Shield, testId: "nav-admin" }]
    : NAV;

  return (
    <div className="min-h-screen bg-[#0A0908] text-[#F4F0EB] flex">
      {/* Sidebar */}
      <aside
        data-testid="app-sidebar"
        className="hidden md:flex w-64 shrink-0 border-r border-white/5 flex-col bg-[#0A0908] sticky top-0 h-screen"
      >
        <Link to="/app" className="flex items-center gap-2 px-6 h-20 border-b border-white/5">
          <span className="text-[#D4AF37] text-2xl font-serif">✦</span>
          <span className="font-serif text-xl">LifeReplay</span>
        </Link>
        <nav className="flex-1 p-4 space-y-1">
          {fullNav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              data-testid={n.testId}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-all ${
                  isActive
                    ? "bg-[#141311] text-[#D4AF37] border border-[#D4AF37]/20"
                    : "text-[#A3A09A] hover:bg-[#141311] hover:text-[#F4F0EB] border border-transparent"
                }`
              }
            >
              <n.icon className="w-4 h-4" strokeWidth={1.5} />
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-white/5">
          <div className="px-4 py-2 mb-2">
            <div className="text-xs uppercase tracking-widest text-[#7A7670]">Signed in</div>
            <div className="text-sm font-medium truncate" data-testid="user-name-display">{user?.name}</div>
            <div className="text-xs text-[#A3A09A] truncate">{user?.email}</div>
          </div>
          <button
            onClick={handleLogout}
            data-testid="logout-button"
            className="w-full flex items-center gap-2 px-4 py-2 rounded-lg text-sm text-[#A3A09A] hover:bg-[#141311] hover:text-[#F4F0EB] transition-all"
          >
            <LogOut className="w-4 h-4" strokeWidth={1.5} /> Sign out
          </button>
        </div>
      </aside>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0A0908]/95 backdrop-blur-xl border-t border-white/10">
        <div className={`grid grid-cols-${fullNav.length}`} style={{ gridTemplateColumns: `repeat(${fullNav.length}, minmax(0, 1fr))` }}>
          {fullNav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              data-testid={`${n.testId}-mobile`}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 py-3 text-[10px] ${
                  isActive ? "text-[#D4AF37]" : "text-[#A3A09A]"
                }`
              }
            >
              <n.icon className="w-5 h-5" strokeWidth={1.5} />
              <span className="truncate max-w-full px-1">{n.label.split(" ")[0]}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      <main className="flex-1 min-w-0 pb-20 md:pb-0">
        <Outlet />
      </main>
    </div>
  );
}
