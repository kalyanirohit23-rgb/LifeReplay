import "@/index.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import AppLayout from "@/components/AppLayout";
import Dashboard from "@/pages/Dashboard";
import Timeline from "@/pages/Timeline";
import NewMemory from "@/pages/NewMemory";
import MemoryDetail from "@/pages/MemoryDetail";
import Chat from "@/pages/Chat";
import Search from "@/pages/Search";
import Admin from "@/pages/Admin";
import WaitlistModal from "@/components/WaitlistModal";

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0A0908]">
        <div className="spinner" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          theme="dark"
          position="top-right"
          toastOptions={{
            style: {
              background: "#141311",
              border: "1px solid rgba(212,175,55,0.2)",
              color: "#F4F0EB",
            },
          }}
        />
        <WaitlistModal />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            element={
              <Protected>
                <AppLayout />
              </Protected>
            }
          >
            <Route path="/app" element={<Dashboard />} />
            <Route path="/app/timeline" element={<Timeline />} />
            <Route path="/app/new" element={<NewMemory />} />
            <Route path="/app/memory/:id" element={<MemoryDetail />} />
            <Route path="/app/chat" element={<Chat />} />
            <Route path="/app/search" element={<Search />} />
            <Route path="/app/admin" element={<Admin />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
