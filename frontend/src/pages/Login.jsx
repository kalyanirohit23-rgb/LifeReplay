import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { ArrowRight } from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(email, password);
      toast.success("Welcome back");
      navigate("/app");
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0A0908] px-6 grain">
      <div className="absolute top-8 left-8">
        <Link to="/" className="font-serif text-2xl text-[#F4F0EB]">
          <span className="text-[#D4AF37]">✦</span> LifeReplay
        </Link>
      </div>
      <div className="w-full max-w-md relative">
        <h1 className="font-serif text-4xl mb-2">Welcome back</h1>
        <p className="text-[#A3A09A] mb-10">Your archive is waiting.</p>
        <form onSubmit={handleSubmit} className="space-y-5" data-testid="login-form">
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-[#7A7670] block mb-2">Email</label>
            <input
              data-testid="login-email-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-[#141311] border border-white/10 rounded-lg px-4 py-3 text-[#F4F0EB] focus:outline-none focus:border-[#D4AF37]/60 transition-colors"
              placeholder="you@yours.com"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-[#7A7670] block mb-2">Password</label>
            <input
              data-testid="login-password-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-[#141311] border border-white/10 rounded-lg px-4 py-3 text-[#F4F0EB] focus:outline-none focus:border-[#D4AF37]/60 transition-colors"
              placeholder="••••••••"
            />
          </div>
          <button
            data-testid="login-submit-button"
            type="submit"
            disabled={submitting}
            className="w-full bg-[#D4AF37] text-[#0A0908] font-medium py-3.5 rounded-full hover:bg-[#F0C74A] glow-gold transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {submitting ? <div className="spinner" /> : <>Continue <ArrowRight className="w-4 h-4" /></>}
          </button>
        </form>
        <p className="text-sm text-[#A3A09A] mt-8 text-center">
          New here?{" "}
          <Link to="/register" data-testid="login-to-register-link" className="text-[#D4AF37] hover:underline">
            Begin your archive →
          </Link>
        </p>
      </div>
    </div>
  );
}
