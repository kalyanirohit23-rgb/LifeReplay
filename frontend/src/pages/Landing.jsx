import { Link } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { motion, useScroll, useTransform, useInView, AnimatePresence } from "framer-motion";
import {
  ArrowRight, BookHeart, Sparkles, Search, Camera, MessagesSquare, Tag,
  Smartphone, Layout, Bot, Clock, Quote, Plus, Minus, Check, Send,
  Mic, BarChart3, Trophy, BookText, Mail,
} from "lucide-react";
import { openWaitlist } from "@/components/WaitlistModal";

/* ─── Media (cinematic stills + bg video) ─────────────────────────── */
const HERO_VIDEO = "https://videos.pexels.com/video-files/8721998/8721998-uhd_2560_1440_30fps.mp4";
const HERO_VIDEO_FALLBACK = "https://videos.pexels.com/video-files/3209828/3209828-uhd_3840_2160_25fps.mp4";
const HERO_POSTER =
  "https://images.unsplash.com/photo-1516635572575-84ee3373085c?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMzN8MHwxfHNlYXJjaHwzfHxjaW5lbWF0aWMlMjBtZW1vcnklMjBwaG90b2dyYXBofGVufDB8fHx8MTc4MTUzMDY4OHww&ixlib=rb-4.1.0&q=85";
const TIMELINE_IMG =
  "https://images.unsplash.com/photo-1583147061993-f75642d915a8?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMzN8MHwxfHNlYXJjaHwyfHxjaW5lbWF0aWMlMjBtZW1vcnklMjBwaG90b2dyYXBofGVufDB8fHx8MTc4MTUzMDY4OHww&ixlib=rb-4.1.0&q=85";
const AI_IMG = "https://images.pexels.com/photos/10325707/pexels-photo-10325707.png?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940";
const CAMERA_IMG =
  "https://images.unsplash.com/photo-1628657485319-5865d0f2791d?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMzN8MHwxfHNlYXJjaHwxfHxjaW5lbWF0aWMlMjBtZW1vcnklMjBwaG90b2dyYXBofGVufDB8fHx8MTc4MTUzMDY4N3ww&ixlib=rb-4.1.0&q=85";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.21, 0.47, 0.32, 0.98], delay: i * 0.08 } }),
};

/* ─── Demo Section (immediately below hero) ─────────────────────────── */
function DemoSection() {
  const [step, setStep] = useState(0);
  const conversation = [
    { role: "user", text: "Show memories from Goa" },
    {
      role: "ai",
      rich: true,
      text: "You visited Goa in Dec 2024.",
      sub: "14 photos · 2 voice notes · 3 journal entries",
    },
  ];
  useEffect(() => {
    if (step < conversation.length) {
      const t = setTimeout(() => setStep(step + 1), step === 0 ? 700 : 1200);
      return () => clearTimeout(t);
    }
  }, [step, conversation.length]);

  return (
    <section className="py-24 sm:py-32 border-t border-white/5 relative">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="max-w-2xl mb-14">
          <span className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-4 block">A 30-second tour</span>
          <h2 className="font-serif text-4xl sm:text-5xl leading-tight">
            See LifeReplay <em className="text-[#D4AF37]">in action.</em>
          </h2>
          <p className="text-[#A3A09A] mt-4 text-lg">
            One click after sign-up, this is what your archive looks like — and what it does for you.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Left: Dashboard preview */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="rounded-2xl border border-white/5 bg-[#141311] overflow-hidden"
            data-testid="demo-dashboard-card"
          >
            <div className="flex items-center gap-1.5 px-5 py-3 border-b border-white/5 bg-[#0A0908]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#3a3631]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#3a3631]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#3a3631]" />
              <span className="ml-3 text-xs text-[#7A7670] font-mono">lifereplay.app / dashboard</span>
            </div>
            <div className="p-6">
              <p className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-1">Welcome back</p>
              <h3 className="font-serif text-2xl mb-5">Your archive, <em className="text-[#D4AF37]">Sara</em></h3>
              <div className="grid grid-cols-2 gap-3 mb-5">
                {[
                  { v: "2,847", l: "Memories", c: "#D4AF37" },
                  { v: "12,403", l: "Photos", c: "#8C9B86" },
                  { v: "186", l: "Voice notes", c: "#B85C38" },
                  { v: "9 yrs", l: "Archived", c: "#F0C74A" },
                ].map((s) => (
                  <div key={s.l} className="bg-[#0A0908] border border-white/5 rounded-lg p-4 hover:border-[#D4AF37]/30 transition-all">
                    <div className="w-1.5 h-1.5 rounded-full mb-3" style={{ background: s.c }} />
                    <div className="font-serif text-2xl">{s.v}</div>
                    <div className="text-xs text-[#A3A09A]">{s.l}</div>
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                {[
                  { d: "Dec 21, 2024", t: "Sunset at Anjuna", m: "joyful", c: "#F0C74A" },
                  { d: "Dec 19, 2024", t: "Old Portuguese church", m: "peaceful", c: "#8C9B86" },
                  { d: "Dec 18, 2024", t: "First evening in Goa", m: "grateful", c: "#D4AF37" },
                ].map((r) => (
                  <div key={r.t} className="flex items-center gap-3 p-3 bg-[#0A0908] border border-white/5 rounded-lg">
                    <div className="w-1 h-8 rounded-full" style={{ background: r.c }} />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-[#7A7670]">{r.d} · <span style={{ color: r.c }}>{r.m}</span></div>
                      <div className="font-serif text-sm truncate">{r.t}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right: AI Chat */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="rounded-2xl border border-white/5 bg-[#141311] overflow-hidden flex flex-col"
            data-testid="demo-chat-card"
          >
            <div className="flex items-center gap-2 px-5 py-3 border-b border-white/5 bg-[#0A0908]">
              <Sparkles className="w-4 h-4 text-[#D4AF37]" />
              <span className="text-xs text-[#F4F0EB] font-medium">Ask your life</span>
              <span className="ml-auto flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4CAF50] animate-pulse" />
                <span className="text-[10px] text-[#7A7670] uppercase tracking-widest">Live · GPT-5.2</span>
              </span>
            </div>
            <div className="p-6 flex-1 space-y-4 min-h-[400px] flex flex-col">
              {conversation.slice(0, step).map((m, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] px-5 py-3 rounded-2xl ${
                      m.role === "user"
                        ? "bg-[#D4AF37] text-[#0A0908] rounded-br-md font-medium"
                        : "bg-[#0A0908] border border-white/5 rounded-bl-md"
                    }`}
                  >
                    <p>{m.text}</p>
                    {m.rich && (
                      <>
                        <p className="text-sm text-[#A3A09A] mt-2">{m.sub}</p>
                        <div className="grid grid-cols-3 gap-1.5 mt-4">
                          {[TIMELINE_IMG, CAMERA_IMG, AI_IMG, HERO_POSTER, TIMELINE_IMG, CAMERA_IMG].map((src, idx) => (
                            <motion.div
                              key={idx}
                              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: 0.6 + idx * 0.08 }}
                              className="aspect-square rounded-md overflow-hidden border border-white/10"
                            >
                              <img src={src} alt="" className="w-full h-full object-cover" />
                            </motion.div>
                          ))}
                        </div>
                        <motion.div
                          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }}
                          className="flex flex-wrap gap-1.5 mt-3"
                        >
                          {["#goa", "#travel", "#family", "#december-2024"].map((t) => (
                            <span key={t} className="text-[10px] px-2 py-0.5 rounded-full bg-[#1F1D1A] text-[#D4AF37] border border-[#D4AF37]/20">
                              {t}
                            </span>
                          ))}
                        </motion.div>
                      </>
                    )}
                  </div>
                </motion.div>
              ))}
              <div className="mt-auto pt-4 flex gap-2">
                <div className="flex-1 px-4 py-2.5 rounded-full bg-[#0A0908] border border-white/10 text-sm text-[#7A7670]">
                  Ask anything about your life...
                </div>
                <div className="w-10 h-10 rounded-full bg-[#D4AF37] flex items-center justify-center">
                  <Send className="w-3.5 h-3.5 text-[#0A0908]" />
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ─── Promise band (honest replacement for fabricated stats) ─────────────────────────── */
function SocialProofBand() {
  const pillars = [
    {
      title: "Private by design",
      text: "Only you ever see your memories. Encrypted at rest, never used for training.",
      color: "#D4AF37",
    },
    {
      title: "AI-powered insights",
      text: "GPT-5.2 answers strictly from your archive — never invents, never embellishes.",
      color: "#8C9B86",
    },
    {
      title: "Built for life stories",
      text: "Not a productivity app. A vault for the moments that made you who you are.",
      color: "#B85C38",
    },
  ];
  return (
    <section
      className="py-20 sm:py-24 border-y border-white/5 bg-gradient-to-b from-[#0A0908] via-[#141311]/40 to-[#0A0908]"
      data-testid="social-proof-band"
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-6">
          {pillars.map((p, i) => (
            <motion.div
              key={p.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.12 }}
              className="text-center md:text-left"
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4 mx-auto md:mx-0 border"
                style={{ background: `${p.color}15`, borderColor: `${p.color}40` }}>
                <Check className="w-4 h-4" style={{ color: p.color }} strokeWidth={2.5} />
              </div>
              <h3 className="font-serif text-2xl mb-2" style={{ color: p.color }}>{p.title}</h3>
              <p className="text-[#A3A09A] leading-relaxed">{p.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Header ─────────────────────────── */
function Header() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header
      data-testid="landing-header"
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        scrolled ? "backdrop-blur-xl bg-[#0A0908]/80 border-b border-white/10" : ""
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8 flex items-center justify-between h-20">
        <Link to="/" data-testid="landing-logo" className="flex items-center gap-2.5">
          <span className="text-[#D4AF37] text-2xl font-serif italic">✦</span>
          <span className="font-serif text-2xl tracking-tight">LifeReplay</span>
        </Link>
        <nav className="hidden md:flex items-center gap-9 text-sm text-[#A3A09A]">
          <a href="#showcase" className="hover:text-[#F4F0EB] transition-colors">Product</a>
          <a href="#ai" className="hover:text-[#F4F0EB] transition-colors">AI</a>
          <a href="#pricing" className="hover:text-[#F4F0EB] transition-colors">Pricing</a>
          <a href="#faq" className="hover:text-[#F4F0EB] transition-colors">FAQ</a>
        </nav>
        <div className="flex items-center gap-3">
          <Link to="/login" data-testid="header-login-link" className="text-sm text-[#A3A09A] hover:text-[#F4F0EB] px-3 py-2">
            Sign in
          </Link>
          <button
            onClick={() => openWaitlist("header")}
            data-testid="header-waitlist-button"
            className="text-sm bg-[#D4AF37] text-[#0A0908] font-medium px-4 py-2 rounded-full hover:bg-[#F0C74A] glow-gold transition-all"
          >
            Join waitlist
          </button>
        </div>
      </div>
    </header>
  );
}

/* ─── Hero ─────────────────────────── */
function Hero() {
  return (
    <section className="relative min-h-screen flex items-center pt-24 grain overflow-hidden">
      {/* Background video */}
      <div className="absolute inset-0">
        <video
          autoPlay muted loop playsInline
          poster={HERO_POSTER}
          className="w-full h-full object-cover opacity-60 scale-105"
          style={{ filter: "saturate(0.7) contrast(1.05)" }}
        >
          <source src={HERO_VIDEO} type="video/mp4" />
          <source src={HERO_VIDEO_FALLBACK} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0908] via-[#0A0908]/80 to-[#0A0908]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0908] via-transparent to-[#0A0908]/40" />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 lg:px-8 py-24 w-full">
        <div className="grid lg:grid-cols-[1.4fr_1fr] gap-16 items-center">
          <div>
            <motion.span
              initial="hidden" animate="visible" custom={0} variants={fadeUp}
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-8"
            >
              <span className="w-8 h-px bg-[#D4AF37]" />
              Memory Intelligence · v2
            </motion.span>

            <motion.h1
              initial="hidden" animate="visible" custom={1} variants={fadeUp}
              data-testid="hero-headline"
              className="font-serif text-5xl sm:text-6xl lg:text-7xl leading-[0.95] tracking-tight mb-6"
            >
              An AI that <em className="text-[#D4AF37] not-italic">remembers</em> <br />
              your life <span className="italic font-light">— so you don't have to.</span>
            </motion.h1>

            <motion.p
              initial="hidden" animate="visible" custom={2} variants={fadeUp}
              className="text-xl text-[#A3A09A] max-w-xl leading-relaxed mb-10"
            >
              Write moments. Anchor photos. Tag the people who shaped you.
              Then ask LifeReplay anything about your life — it answers from the archive only you can see.
            </motion.p>

            <motion.div
              initial="hidden" animate="visible" custom={3} variants={fadeUp}
              className="flex flex-wrap items-center gap-3 mb-10"
            >
              <button
                onClick={() => openWaitlist("hero")}
                data-testid="hero-cta-button"
                className="group inline-flex items-center gap-2 bg-[#D4AF37] text-[#0A0908] px-7 py-3.5 rounded-full font-medium hover:bg-[#F0C74A] glow-gold transition-all"
              >
                Join the waitlist
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              <Link
                to="/register"
                data-testid="hero-secondary-cta"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-white/15 text-[#F4F0EB] hover:border-[#D4AF37]/40 hover:text-[#D4AF37] transition-all text-sm"
              >
                Try the demo
              </Link>
            </motion.div>

            {/* Honest value props (replaces fabricated metrics) */}
            <motion.div
              initial="hidden" animate="visible" custom={4} variants={fadeUp}
              className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-[#A3A09A]"
              data-testid="hero-value-props"
            >
              {[
                "Private by design",
                "AI-powered insights",
                "Built for life stories",
              ].map((v) => (
                <span key={v} className="inline-flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#D4AF37]" strokeWidth={2.5} />
                  {v}
                </span>
              ))}
            </motion.div>
          </div>

          {/* Floating glass cards — parallax */}
          <HeroFloatingCards />
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-xs text-[#7A7670] tracking-[0.3em] uppercase animate-pulse">
        Scroll
      </div>
    </section>
  );
}

function HeroFloatingCards() {
  const ref = useRef(null);
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 600], [0, -60]);
  const y2 = useTransform(scrollY, [0, 600], [0, 40]);
  const y3 = useTransform(scrollY, [0, 600], [0, -90]);

  return (
    <div ref={ref} className="relative hidden lg:block h-[480px]">
      <motion.div
        style={{ y: y1 }}
        initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5, duration: 0.8 }}
        className="absolute top-0 right-0 w-64 p-5 rounded-2xl backdrop-blur-xl bg-white/[0.04] border border-white/10 shadow-2xl"
      >
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/30 flex items-center justify-center">
            <BookHeart className="w-4 h-4 text-[#D4AF37]" />
          </div>
          <div>
            <div className="text-xs text-[#A3A09A]">Memories kept</div>
            <div className="font-serif text-2xl">2,847</div>
          </div>
        </div>
        <div className="h-1 bg-white/5 rounded-full overflow-hidden">
          <div className="h-full bg-[#D4AF37] w-3/4" />
        </div>
      </motion.div>

      <motion.div
        style={{ y: y2 }}
        initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.7, duration: 0.8 }}
        className="absolute top-32 left-0 w-72 p-5 rounded-2xl backdrop-blur-xl bg-white/[0.04] border border-white/10 shadow-2xl"
      >
        <div className="flex items-center gap-2 text-xs text-[#D4AF37] uppercase tracking-widest mb-3">
          <Camera className="w-3.5 h-3.5" /> Photos archived
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {[TIMELINE_IMG, CAMERA_IMG, AI_IMG].map((src, i) => (
            <div key={i} className="aspect-square rounded-md overflow-hidden">
              <img src={src} alt="" className="w-full h-full object-cover" />
            </div>
          ))}
        </div>
        <div className="text-sm text-[#A3A09A] mt-3">12,403 photographs</div>
      </motion.div>

      <motion.div
        style={{ y: y3 }}
        initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.9, duration: 0.8 }}
        className="absolute bottom-0 right-8 w-72 p-5 rounded-2xl backdrop-blur-xl bg-white/[0.04] border border-white/10 shadow-2xl"
      >
        <div className="flex items-center gap-2 text-xs text-[#D4AF37] uppercase tracking-widest mb-2">
          <Sparkles className="w-3.5 h-3.5" /> AI insight
        </div>
        <p className="text-sm text-[#F4F0EB] leading-relaxed italic">
          "Your happiest months consistently fall after long walks with Maya."
        </p>
        <div className="text-[10px] text-[#7A7670] mt-3 uppercase tracking-widest">— LifeReplay AI</div>
      </motion.div>
    </div>
  );
}

/* ─── Featured-in / Logo bar ─────────────────────────── */
function FeaturedIn() {
  const logos = ["TechCrunch", "Product Hunt", "FutureTools", "The Verge", "WIRED"];
  return (
    <section className="border-y border-white/5 bg-[#0A0908]" data-testid="featured-in-bar">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        <span className="text-xs uppercase tracking-[0.3em] text-[#7A7670]">Featured in</span>
        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-3">
          {logos.map((name) => (
            <span
              key={name}
              className="font-serif italic text-lg text-[#A3A09A] hover:text-[#D4AF37] transition-colors"
            >
              {name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Product Showcase ─────────────────────────── */
const SHOWCASE = [
  { id: "dashboard", label: "Dashboard", icon: Layout, testId: "showcase-tab-dashboard" },
  { id: "ai", label: "AI Chat", icon: Bot, testId: "showcase-tab-ai" },
  { id: "timeline", label: "Timeline", icon: Clock, testId: "showcase-tab-timeline" },
  { id: "archive", label: "Memory Archive", icon: Search, testId: "showcase-tab-archive" },
];

function ProductShowcase() {
  const [active, setActive] = useState("dashboard");
  return (
    <section id="showcase" className="py-32 relative">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="max-w-2xl mb-14">
          <span className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-4 block">The product</span>
          <h2 className="font-serif text-4xl sm:text-5xl leading-tight">
            See it. <em className="text-[#D4AF37]">Feel it.</em>
          </h2>
          <p className="text-[#A3A09A] mt-4 text-lg">Every surface designed to make remembering feel like an act of love.</p>
        </div>

        <div className="flex flex-wrap gap-2 mb-8" data-testid="showcase-tabs">
          {SHOWCASE.map((s) => (
            <button
              key={s.id}
              onClick={() => setActive(s.id)}
              data-testid={s.testId}
              className={`px-5 py-2.5 rounded-full text-sm flex items-center gap-2 border transition-all ${
                active === s.id
                  ? "border-[#D4AF37] text-[#D4AF37] bg-[#D4AF37]/10"
                  : "border-white/10 text-[#A3A09A] hover:text-[#F4F0EB] hover:border-white/30"
              }`}
            >
              <s.icon className="w-4 h-4" strokeWidth={1.5} />
              {s.label}
            </button>
          ))}
        </div>

        <div className="relative rounded-3xl border border-white/5 bg-[#0A0908] overflow-hidden">
          <AnimatePresence mode="wait">
            {active === "dashboard" && <ShotShell key="d" src="/screenshots/dashboard.jpg" label="Dashboard" />}
            {active === "ai" && <ShotShell key="a" src="/screenshots/chat.jpg" label="Ask your life" />}
            {active === "timeline" && <ShotShell key="t" src="/screenshots/timeline.jpg" label="Timeline" />}
            {active === "archive" && <ShotShell key="r" src="/screenshots/search.jpg" label="Memory archive" />}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

function ShotShell({ src, label }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.4 }}
      className="relative"
      data-testid={`showcase-shot-${label.toLowerCase().replace(/\s+/g, "-")}`}
    >
      {/* Browser-like chrome */}
      <div className="flex items-center gap-1.5 px-5 py-3 border-b border-white/5 bg-[#141311]">
        <span className="w-2.5 h-2.5 rounded-full bg-[#3a3631]" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#3a3631]" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#3a3631]" />
        <span className="ml-3 text-xs text-[#7A7670] font-mono">lifereplay.app · {label}</span>
      </div>
      <img
        src={src}
        alt={label}
        loading="lazy"
        className="w-full block"
        style={{ maxHeight: "640px", objectFit: "cover", objectPosition: "top" }}
      />
    </motion.div>
  );
}

/* Old mockup helpers kept as fallback (unused) */
function MockShell({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="p-6 lg:p-10"
    >
      {children}
    </motion.div>
  );
}

function DashboardMockup() {
  return (
    <MockShell>
      <div className="rounded-xl border border-white/5 bg-[#0A0908] p-6 lg:p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-1">Good evening</p>
            <h3 className="font-serif text-3xl">Hello, <em className="text-[#D4AF37]">Sara</em></h3>
          </div>
          <div className="text-xs bg-[#D4AF37] text-[#0A0908] px-3 py-1.5 rounded-full font-medium">+ New memory</div>
        </div>
        <div className="grid grid-cols-4 gap-3 mb-6">
          {[
            { v: "2,847", l: "Memories" },
            { v: "12,403", l: "Photos" },
            { v: "186", l: "Conversations" },
            { v: "7", l: "Moods" },
          ].map((s) => (
            <div key={s.l} className="bg-[#141311] border border-white/5 rounded-lg p-4">
              <div className="font-serif text-2xl">{s.v}</div>
              <div className="text-xs text-[#A3A09A]">{s.l}</div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[TIMELINE_IMG, CAMERA_IMG, AI_IMG].map((src, i) => (
            <div key={i} className="bg-[#141311] border border-white/5 rounded-lg overflow-hidden">
              <img src={src} alt="" className="w-full h-32 object-cover" />
              <div className="p-3">
                <div className="text-xs text-[#7A7670]">2024-08-{15 + i} · <span className="text-[#D4AF37]">nostalgic</span></div>
                <div className="font-serif text-base mt-1">{["Lisbon, in honey light", "First snow with Maya", "The garden at dawn"][i]}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </MockShell>
  );
}

function AIMockup() {
  const [step, setStep] = useState(0);
  const lines = [
    { role: "user", text: "What were my happiest years?" },
    { role: "ai", text: "Looking across your archive, 2022 and 2024 carry the highest joyful sentiment. Your trip to Goa appears in 14 memories — most tagged with 'peace' and 'family'." },
    { role: "user", text: "And what surprised me most?" },
    { role: "ai", text: "You wrote three times about \"unexpected kindness from strangers.\" The first was on a train to Kyoto, 2023." },
  ];
  useEffect(() => {
    if (step < lines.length) {
      const t = setTimeout(() => setStep(step + 1), step === 0 ? 600 : 1400);
      return () => clearTimeout(t);
    }
  }, [step, lines.length]);
  return (
    <MockShell>
      <div className="rounded-xl border border-white/5 bg-[#0A0908] p-6 lg:p-8 min-h-[500px] flex flex-col">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/5">
          <Sparkles className="w-5 h-5 text-[#D4AF37]" />
          <h3 className="font-serif text-xl">Ask your life</h3>
          <span className="text-xs text-[#7A7670] ml-auto">GPT-5.2 · grounded in your memories</span>
        </div>
        <div className="flex-1 space-y-4 mb-4">
          {lines.slice(0, step).map((l, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
              className={`flex ${l.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] px-5 py-3 rounded-2xl ${
                  l.role === "user"
                    ? "bg-[#D4AF37] text-[#0A0908] rounded-br-md font-medium"
                    : "bg-[#141311] border border-white/5 rounded-bl-md"
                }`}
              >
                {l.text}
              </div>
            </motion.div>
          ))}
        </div>
        <div className="flex gap-2 mt-auto">
          <div className="flex-1 px-4 py-3 rounded-full bg-[#141311] border border-white/10 text-sm text-[#7A7670]">
            Ask anything about your life...
          </div>
          <div className="w-11 h-11 rounded-full bg-[#D4AF37] flex items-center justify-center">
            <Send className="w-4 h-4 text-[#0A0908]" />
          </div>
        </div>
      </div>
    </MockShell>
  );
}

function TimelineMockup() {
  const items = [
    { year: "2017", title: "Began MBA at Stanford", mood: "proud", color: "#F0C74A" },
    { year: "2020", title: "Launched first business", mood: "joyful", color: "#F0C74A" },
    { year: "2022", title: "Moved to Lisbon", mood: "bittersweet", color: "#B85C38" },
    { year: "2024", title: "Promoted to VP, married Maya", mood: "grateful", color: "#D4AF37" },
    { year: "2026", title: "Started LifeReplay archive", mood: "peaceful", color: "#8C9B86" },
  ];
  return (
    <MockShell>
      <div className="rounded-xl border border-white/5 bg-[#0A0908] p-8 lg:p-12">
        <div className="relative pl-12">
          <div className="absolute left-3 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-[#D4AF37]/40 to-transparent" />
          {items.map((it, i) => (
            <motion.div
              key={it.year}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.12 }}
              className="relative mb-10 last:mb-0"
            >
              <div
                className="absolute -left-[42px] top-2 w-3 h-3 rounded-full"
                style={{ background: it.color, boxShadow: `0 0 14px ${it.color}` }}
              />
              <div className="font-serif text-2xl text-[#D4AF37] mb-1">{it.year}</div>
              <div className="font-serif text-xl">{it.title}</div>
              <div className="text-xs uppercase tracking-widest text-[#7A7670] mt-1">{it.mood}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </MockShell>
  );
}

function MobileMockup() {
  return (
    <MockShell>
      <div className="flex justify-center py-8">
        <div className="w-72 rounded-[3rem] border-8 border-[#141311] bg-[#0A0908] overflow-hidden shadow-2xl glow-gold">
          <div className="h-6 bg-[#0A0908] flex justify-center items-end pb-1">
            <div className="w-20 h-1 bg-[#1F1D1A] rounded-full" />
          </div>
          <div className="px-5 py-6">
            <div className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-1">Today</div>
            <h3 className="font-serif text-2xl mb-5">A new memory</h3>
            <div className="space-y-3">
              <div className="bg-[#141311] border border-white/5 rounded-xl p-4">
                <div className="text-xs text-[#7A7670] mb-1">14 Jun · nostalgic</div>
                <div className="font-serif text-base">Coffee with mum</div>
              </div>
              <div className="bg-[#141311] border border-white/5 rounded-xl overflow-hidden">
                <img src={CAMERA_IMG} alt="" className="w-full h-32 object-cover" />
                <div className="p-3">
                  <div className="text-xs text-[#7A7670] mb-1">12 Jun · joyful</div>
                  <div className="font-serif text-base">Sea at golden hour</div>
                </div>
              </div>
              <div className="bg-[#141311] border border-white/5 rounded-xl p-4">
                <div className="text-xs text-[#7A7670] mb-1">10 Jun · grateful</div>
                <div className="font-serif text-base">Sunday lunch, all six of us</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MockShell>
  );
}

/* ─── WOW AI Section ─────────────────────────── */
function AIWow() {
  return (
    <section id="ai" className="py-32 relative overflow-hidden">
      <div className="absolute inset-0 opacity-30">
        <img src={AI_IMG} alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0908] via-[#0A0908]/80 to-[#0A0908]/20" />
      </div>
      <div className="relative max-w-7xl mx-auto px-6 lg:px-8 grid lg:grid-cols-2 gap-16 items-center">
        <div>
          <span className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-4 block">AI you, by AI</span>
          <h2 className="font-serif text-4xl sm:text-6xl leading-[0.95] mb-6">
            Ask your life. <br />
            <em className="text-[#D4AF37]">It answers.</em>
          </h2>
          <p className="text-lg text-[#A3A09A] max-w-lg mb-8">
            GPT-5.2 has read every memory you've kept — and only those. No invented stories.
            Just gentle, grounded reflection in a voice that feels like a thoughtful friend.
          </p>
          <ul className="space-y-3 text-sm text-[#A3A09A]">
            {[
              "Grounded in your archive — never hallucinated",
              "Cites specific memories by date and mood",
              "Asks gentle follow-up questions",
              "Streams word-by-word, like thinking aloud",
            ].map((t) => (
              <li key={t} className="flex items-start gap-3">
                <Check className="w-4 h-4 text-[#D4AF37] mt-0.5 shrink-0" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="rounded-2xl backdrop-blur-xl bg-white/[0.03] border border-white/10 p-6 lg:p-8 shadow-2xl"
        >
          <div className="flex items-center gap-2 mb-6 pb-4 border-b border-white/5">
            <span className="w-2 h-2 rounded-full bg-[#4CAF50] animate-pulse" />
            <span className="text-xs uppercase tracking-widest text-[#A3A09A]">Live · LifeReplay AI</span>
          </div>
          <div className="space-y-4">
            <div className="flex justify-end">
              <div className="bg-[#D4AF37] text-[#0A0908] px-5 py-3 rounded-2xl rounded-br-md max-w-[80%] font-medium">
                What were my happiest years?
              </div>
            </div>
            <motion.div
              initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="bg-[#141311] border border-white/5 px-5 py-4 rounded-2xl rounded-bl-md max-w-[90%] text-[#F4F0EB]"
            >
              <p className="mb-2">
                <strong className="text-[#D4AF37]">2022 and 2024</strong> show the highest positive sentiment in your archive.
              </p>
              <p className="text-sm text-[#A3A09A]">
                Your trip to <em className="text-[#F4F0EB] not-italic">Goa</em> appears in <strong className="text-[#F4F0EB]">14 memories</strong> — most tagged with "peace" and "family." Would you like to revisit one?
              </p>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ─── Timeline scroll animation ─────────────────────────── */
function TimelineScroll() {
  const items = [
    { year: "2017", title: "MBA at Stanford" },
    { year: "2020", title: "Business Launch" },
    { year: "2022", title: "New City" },
    { year: "2024", title: "Promotion" },
    { year: "2026", title: "Began LifeReplay" },
  ];
  return (
    <section className="py-32 border-t border-white/5">
      <div className="max-w-5xl mx-auto px-6 lg:px-8">
        <div className="text-center mb-20">
          <span className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-4 block">A life in chapters</span>
          <h2 className="font-serif text-4xl sm:text-5xl">Every year. <em className="text-[#D4AF37]">Anchored.</em></h2>
        </div>
        <div className="relative">
          <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-[#D4AF37]/30 to-transparent" />
          {items.map((it, i) => (
            <motion.div
              key={it.year}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6 }}
              className={`relative md:grid md:grid-cols-2 gap-12 items-center mb-16 last:mb-0 ${
                i % 2 ? "md:[&>*:first-child]:order-2" : ""
              }`}
            >
              <div className={i % 2 ? "md:text-left" : "md:text-right"}>
                <div className="font-serif text-5xl text-[#D4AF37] mb-1">{it.year}</div>
                <div className="font-serif text-2xl">{it.title}</div>
              </div>
              <div className="hidden md:flex justify-center">
                <div className="w-4 h-4 rounded-full bg-[#D4AF37] glow-gold" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Features Bento (6 cards) ─────────────────────────── */
const FEATURES = [
  {
    icon: BookText, title: "Memory Journal",
    text: "Write moments as long or short as you need. Date them. Mood them. Tag them.",
    color: "#D4AF37",
  },
  {
    icon: Mic, title: "Voice Notes",
    text: "Speak when typing feels heavy. Auto-transcribed, searchable, kept forever.",
    color: "#B85C38",
  },
  {
    icon: MessagesSquare, title: "AI Memory Search",
    text: "Ask in plain language. GPT-5.2 finds, ranks and explains across your whole archive.",
    color: "#F0C74A",
  },
  {
    icon: Camera, title: "Photo Archive",
    text: "Anchor each memory with an image. Auto-organized by time, place and feeling.",
    color: "#8C9B86",
  },
  {
    icon: BarChart3, title: "Life Analytics",
    text: "See the rhythm of your years — mood trends, recurring people, peak chapters.",
    color: "#D4AF37",
  },
  {
    icon: Trophy, title: "Career Story Builder",
    text: "Turn milestones into résumés, interview narratives, or a founder's keynote.",
    color: "#F0C74A",
  },
];

function FeatureBento() {
  return (
    <section className="py-32 relative">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="max-w-2xl mb-16">
          <span className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-4 block">Six pillars</span>
          <h2 className="font-serif text-4xl sm:text-5xl leading-tight">
            Not another journal. <em className="text-[#D4AF37]">A living archive</em> of you.
          </h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              data-testid={`feature-card-${i}`}
              className="group relative rounded-2xl border border-white/5 bg-[#141311] p-7 overflow-hidden hover:border-[#D4AF37]/30 hover:-translate-y-1 transition-all duration-500"
            >
              <div
                className="absolute -top-20 -right-20 w-40 h-40 rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-700"
                style={{ background: f.color }}
              />
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-5 border"
                style={{
                  background: `${f.color}15`,
                  borderColor: `${f.color}40`,
                }}
              >
                <f.icon className="w-5 h-5" style={{ color: f.color }} strokeWidth={1.5} />
              </div>
              <h3 className="font-serif text-2xl mb-2 group-hover:text-[#D4AF37] transition-colors">{f.title}</h3>
              <p className="text-[#A3A09A] leading-relaxed">{f.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function BentoCard({ className = "", image, icon: Icon, title, text, compact }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className={`relative rounded-2xl border border-white/5 overflow-hidden bg-[#141311] group hover:border-[#D4AF37]/30 transition-all duration-500 ${className}`}
    >
      {image && (
        <>
          <img src={image} alt="" className="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:opacity-40 group-hover:scale-105 transition-all duration-700" />
          <div className="absolute inset-0 bg-gradient-to-tr from-[#0A0908] via-[#0A0908]/70 to-transparent" />
        </>
      )}
      <div className={`relative h-full p-6 lg:p-8 flex flex-col ${compact ? "justify-start" : "justify-end"}`}>
        <Icon className={`text-[#D4AF37] mb-3 ${compact ? "w-6 h-6" : "w-7 h-7 mb-4"}`} strokeWidth={1.5} />
        <h3 className={`font-serif mb-2 ${compact ? "text-xl" : "text-3xl"}`}>{title}</h3>
        <p className={`text-[#A3A09A] ${compact ? "text-sm" : "max-w-md"}`}>{text}</p>
      </div>
    </motion.div>
  );
}

/* ─── Testimonials ─────────────────────────── */
const TESTIMONIALS = [
  {
    quote: "It's the first product that made me feel I was building something for my grandchildren, not just journaling.",
    name: "Aria Mehta",
    role: "Writer · Mumbai",
    color: "#D4AF37",
  },
  {
    quote: "I asked it what brought me peace last year. The answer made me cry — and then book a flight home.",
    name: "Marco Lin",
    role: "Architect · Lisbon",
    color: "#8C9B86",
  },
  {
    quote: "Like Notion fell in love with a film camera. The most beautiful app on my phone.",
    name: "Sara Holloway",
    role: "Designer · San Francisco",
    color: "#B85C38",
  },
];

function Testimonials() {
  return (
    <section className="py-32 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-4 block">Loved by keepers</span>
          <h2 className="font-serif text-4xl sm:text-5xl">Why people stay.</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.12 }}
              className="bg-[#141311] border border-white/5 rounded-2xl p-8 hover:border-[#D4AF37]/20 transition-all"
            >
              <Quote className="w-6 h-6 text-[#D4AF37] mb-5" strokeWidth={1.5} />
              <p className="font-serif text-xl leading-snug mb-8">"{t.quote}"</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full" style={{ background: t.color }} />
                <div>
                  <div className="font-medium">{t.name}</div>
                  <div className="text-xs text-[#7A7670]">{t.role}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Pricing ─────────────────────────── */
function Pricing() {
  return (
    <section id="pricing" className="py-32 border-t border-white/5">
      <div className="max-w-5xl mx-auto px-6 lg:px-8 text-center">
        <span className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-4 block">Pricing</span>
        <h2 className="font-serif text-4xl sm:text-5xl mb-3">Simple. Forever.</h2>
        <p className="text-[#A3A09A] mb-16">Free during early access. Your memories belong to you.</p>
        <div className="grid sm:grid-cols-2 gap-6 max-w-3xl mx-auto text-left">
          <div className="border border-white/10 rounded-2xl p-10 bg-[#141311]">
            <h3 className="font-serif text-2xl mb-1">Keeper</h3>
            <p className="text-[#A3A09A] text-sm mb-6">For starting your archive</p>
            <div className="font-serif text-5xl mb-6">Free</div>
            <ul className="space-y-3 text-sm text-[#A3A09A] mb-8">
              <li className="flex gap-2"><Check className="w-4 h-4 text-[#D4AF37] mt-0.5 shrink-0" /> Unlimited memories</li>
              <li className="flex gap-2"><Check className="w-4 h-4 text-[#D4AF37] mt-0.5 shrink-0" /> AI chat with your memories</li>
              <li className="flex gap-2"><Check className="w-4 h-4 text-[#D4AF37] mt-0.5 shrink-0" /> Photo attachments</li>
              <li className="flex gap-2"><Check className="w-4 h-4 text-[#D4AF37] mt-0.5 shrink-0" /> Mood & tag organization</li>
            </ul>
            <button
              onClick={() => openWaitlist("pricing-keeper")}
              data-testid="pricing-keeper-cta"
              className="w-full py-3 rounded-full border border-[#D4AF37]/40 text-[#D4AF37] hover:bg-[#D4AF37]/10 transition-all text-sm font-medium"
            >
              Join the waitlist
            </button>
          </div>
          <div className="border border-[#D4AF37]/40 rounded-2xl p-10 bg-gradient-to-br from-[#141311] to-[#1F1D1A] relative glow-gold">
            <span className="absolute top-4 right-4 text-[10px] uppercase tracking-widest text-[#D4AF37] border border-[#D4AF37]/40 px-2 py-1 rounded-full">
              Coming soon
            </span>
            <h3 className="font-serif text-2xl mb-1">Heirloom</h3>
            <p className="text-[#A3A09A] text-sm mb-6">A legacy edition</p>
            <div className="font-serif text-5xl mb-6">$9<span className="text-base text-[#A3A09A]">/mo</span></div>
            <ul className="space-y-3 text-sm text-[#A3A09A] mb-8">
              <li className="flex gap-2"><Check className="w-4 h-4 text-[#D4AF37] mt-0.5 shrink-0" /> Everything in Keeper</li>
              <li className="flex gap-2"><Check className="w-4 h-4 text-[#D4AF37] mt-0.5 shrink-0" /> Voice notes & transcription</li>
              <li className="flex gap-2"><Check className="w-4 h-4 text-[#D4AF37] mt-0.5 shrink-0" /> Export to PDF book</li>
              <li className="flex gap-2"><Check className="w-4 h-4 text-[#D4AF37] mt-0.5 shrink-0" /> Time capsule emails</li>
            </ul>
            <button
              onClick={() => openWaitlist("pricing-heirloom")}
              data-testid="pricing-heirloom-cta"
              className="w-full py-3 rounded-full bg-[#D4AF37] text-[#0A0908] hover:bg-[#F0C74A] transition-all text-sm font-medium"
            >
              Reserve early access
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── FAQ ─────────────────────────── */
const FAQS = [
  { q: "Who owns my memories?", a: "You do. Always. We will never train models on your private memories. Export anytime in plain JSON." },
  { q: "Is the AI reading my data?", a: "Only your own memories are passed to the model — only when you ask it a question. Nothing is shared across users, and nothing is used for training." },
  { q: "Can I import old journals?", a: "Yes. Paste any text into a new memory. Bulk import (.txt, .md, .docx) is in beta and rolling out monthly." },
  { q: "What happens if you shut down?", a: "We give 90 days notice + automatic export of every memory, photo, and conversation in open formats. Your archive is yours." },
  { q: "Is it really free?", a: "The Keeper plan is free forever. We may add an optional Heirloom tier with voice notes, exports to PDF, and time-capsule emails — but the core remains free." },
];

function FAQ() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="py-32 border-t border-white/5">
      <div className="max-w-3xl mx-auto px-6 lg:px-8">
        <div className="text-center mb-14">
          <span className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-4 block">Questions</span>
          <h2 className="font-serif text-4xl sm:text-5xl">Asked. <em className="text-[#D4AF37]">Answered.</em></h2>
        </div>
        <div className="space-y-3">
          {FAQS.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q} className="border border-white/10 rounded-2xl overflow-hidden bg-[#141311]">
                <button
                  data-testid={`faq-toggle-${i}`}
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left hover:bg-[#1F1D1A] transition-colors"
                >
                  <span className="font-serif text-lg">{f.q}</span>
                  {isOpen ? <Minus className="w-5 h-5 text-[#D4AF37] shrink-0" /> : <Plus className="w-5 h-5 text-[#D4AF37] shrink-0" />}
                </button>
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <p className="px-6 pb-6 text-[#A3A09A] leading-relaxed">{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ─── Final CTA + Footer ─────────────────────────── */
function FinalCTA() {
  return (
    <section className="py-32 relative grain">
      <div className="max-w-3xl mx-auto px-6 text-center">
        <Sparkles className="w-8 h-8 text-[#D4AF37] mx-auto mb-6" strokeWidth={1.5} />
        <h2 className="font-serif text-4xl sm:text-6xl mb-6 leading-tight">
          The story you'll wish you'd written. <br />
          <em className="text-[#D4AF37]">Be there when it opens.</em>
        </h2>
        <p className="text-[#A3A09A] mb-10 max-w-xl mx-auto">
          Early access is rolling out in small, careful waves. Join the waitlist — we'll save your seat.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => openWaitlist("footer-cta")}
            data-testid="footer-cta-button"
            className="inline-flex items-center gap-2 bg-[#D4AF37] text-[#0A0908] px-8 py-4 rounded-full font-medium hover:bg-[#F0C74A] glow-gold transition-all"
          >
            <Mail className="w-4 h-4" /> Join the waitlist
          </button>
          <Link
            to="/register"
            data-testid="footer-try-demo"
            className="inline-flex items-center gap-2 px-6 py-4 rounded-full border border-white/15 text-[#A3A09A] hover:text-[#F4F0EB] hover:border-[#D4AF37]/40 transition-all text-sm"
          >
            Try the demo
          </Link>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-white/5 py-10">
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row gap-4 items-center justify-between text-sm text-[#7A7670]">
        <div className="font-serif">✦ LifeReplay AI · {new Date().getFullYear()}</div>
        <div>Made with reverence for the moments that made you.</div>
      </div>
    </footer>
  );
}

/* ─── Default export ─────────────────────────── */
export default function Landing() {
  return (
    <div className="min-h-screen bg-[#0A0908] text-[#F4F0EB] overflow-x-hidden">
      <Header />
      <Hero />
      <DemoSection />
      <SocialProofBand />
      <FeaturedIn />
      <ProductShowcase />
      <AIWow />
      <TimelineScroll />
      <FeatureBento />
      <Testimonials />
      <Pricing />
      <FAQ />
      <FinalCTA />
      <Footer />
    </div>
  );
}
