import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { ArrowRight } from "lucide-react";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await register(name, email, password);
      toast.success("Welcome to LifeReplay");
      navigate("/app");
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Registration failed");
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
        <h1 className="font-serif text-4xl mb-2">Begin your archive</h1>
        <p className="text-[#A3A09A] mb-10">A few details and you're in.</p>
        <form onSubmit={handleSubmit} className="space-y-5" data-testid="register-form">
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-[#7A7670] block mb-2">Your name</label>
            <input
              data-testid="register-name-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={1}
              maxLength={80}
              className="w-full bg-[#141311] border border-white/10 rounded-lg px-4 py-3 text-[#F4F0EB] focus:outline-none focus:border-[#D4AF37]/60 transition-colors"
              placeholder="Sara Holloway"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-[#7A7670] block mb-2">Email</label>
            <input
              data-testid="register-email-input"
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
              data-testid="register-password-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full bg-[#141311] border border-white/10 rounded-lg px-4 py-3 text-[#F4F0EB] focus:outline-none focus:border-[#D4AF37]/60 transition-colors"
              placeholder="At least 6 characters"
            />
          </div>
          <button
            data-testid="register-submit-button"
            type="submit"
            disabled={submitting}
            className="w-full bg-[#D4AF37] text-[#0A0908] font-medium py-3.5 rounded-full hover:bg-[#F0C74A] glow-gold transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {submitting ? <div className="spinner" /> : <>Begin <ArrowRight className="w-4 h-4" /></>}
          </button>
        </form>
        <p className="text-sm text-[#A3A09A] mt-8 text-center">
          Already keeping memories?{" "}
          <Link to="/login" data-testid="register-to-login-link" className="text-[#D4AF37] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
