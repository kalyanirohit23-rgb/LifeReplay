import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles, Check, ArrowRight } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";

/**
 * Global waitlist modal — listens to window event "open-waitlist".
 * Use openWaitlist(referrer) helper or fire CustomEvent('open-waitlist', { detail: { referrer } }).
 */
export function openWaitlist(referrer = "cta") {
  window.dispatchEvent(new CustomEvent("open-waitlist", { detail: { referrer } }));
}

export default function WaitlistModal() {
  const [open, setOpen] = useState(false);
  const [referrer, setReferrer] = useState("cta");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null); // { position }

  useEffect(() => {
    const h = (e) => {
      setReferrer(e.detail?.referrer || "cta");
      setOpen(true);
      setSuccess(null);
    };
    window.addEventListener("open-waitlist", h);
    return () => window.removeEventListener("open-waitlist", h);
  }, []);

  const close = () => {
    setOpen(false);
    setTimeout(() => {
      setEmail("");
      setName("");
      setSuccess(null);
    }, 300);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await api.post("/waitlist", { email: email.trim(), name: name.trim() || null, referrer });
      setSuccess({ position: data.position, already: data.status === "already_joined" });
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Could not join. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 backdrop-blur-md bg-black/70"
          onClick={close}
          data-testid="waitlist-modal"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ duration: 0.3 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#141311] border border-[#D4AF37]/20 rounded-2xl p-8 shadow-2xl relative glow-gold"
          >
            <button
              onClick={close}
              data-testid="waitlist-close-button"
              className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center text-[#A3A09A] hover:text-[#F4F0EB] hover:bg-white/5 transition-all"
            >
              <X className="w-4 h-4" />
            </button>

            {success ? (
              <div data-testid="waitlist-success-state" className="text-center py-4">
                <motion.div
                  initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.1, type: "spring" }}
                  className="w-16 h-16 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center mx-auto mb-6"
                >
                  <Check className="w-7 h-7 text-[#D4AF37]" strokeWidth={2} />
                </motion.div>
                <h3 className="font-serif text-3xl mb-2">
                  {success.already ? "You're already on it." : "You're in."}
                </h3>
                <p className="text-[#A3A09A] mb-5">
                  {success.already
                    ? "We have your email saved. We'll be in touch soon."
                    : "Watch your inbox — early access invites are going out in waves."}
                </p>
                <div className="inline-block px-4 py-2 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/5">
                  <span className="text-xs uppercase tracking-widest text-[#A3A09A] mr-2">Position</span>
                  <span className="font-serif text-xl text-[#D4AF37]">#{success.position}</span>
                </div>
                <button
                  onClick={close}
                  data-testid="waitlist-done-button"
                  className="mt-6 w-full bg-transparent border border-white/10 text-[#A3A09A] hover:text-[#F4F0EB] hover:border-white/30 py-3 rounded-full text-sm transition-all"
                >
                  Close
                </button>
              </div>
            ) : (
              <>
                <Sparkles className="w-7 h-7 text-[#D4AF37] mb-4" strokeWidth={1.5} />
                <h3 className="font-serif text-3xl mb-2">Join the waitlist</h3>
                <p className="text-[#A3A09A] mb-6 text-sm">
                  Early access invites go out in small waves. We'll never spam you, sell your email, or use it for training.
                </p>
                <form onSubmit={submit} className="space-y-4" data-testid="waitlist-form">
                  <input
                    data-testid="waitlist-name-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name (optional)"
                    className="w-full bg-[#0A0908] border border-white/10 rounded-lg px-4 py-3 text-[#F4F0EB] focus:outline-none focus:border-[#D4AF37]/60 transition-colors"
                  />
                  <input
                    data-testid="waitlist-email-input"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@yours.com"
                    className="w-full bg-[#0A0908] border border-white/10 rounded-lg px-4 py-3 text-[#F4F0EB] focus:outline-none focus:border-[#D4AF37]/60 transition-colors"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    data-testid="waitlist-submit-button"
                    className="w-full bg-[#D4AF37] text-[#0A0908] font-medium py-3.5 rounded-full hover:bg-[#F0C74A] glow-gold transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {submitting ? <div className="spinner" /> : <>Join waitlist <ArrowRight className="w-4 h-4" /></>}
                  </button>
                </form>
                <p className="text-[10px] text-[#7A7670] mt-4 text-center uppercase tracking-widest">
                  No spam · No selling · Private by design
                </p>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
