import { Link } from "react-router-dom";
import { useState } from "react";
import { ArrowRight, BookHeart, Sparkles, Search, Camera, MessagesSquare, Tag } from "lucide-react";

const HERO_IMG =
  "https://images.unsplash.com/photo-1516635572575-84ee3373085c?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMzN8MHwxfHNlYXJjaHwzfHxjaW5lbWF0aWMlMjBtZW1vcnklMjBwaG90b2dyYXBofGVufDB8fHx8MTc4MTUzMDY4OHww&ixlib=rb-4.1.0&q=85";
const TIMELINE_IMG =
  "https://images.unsplash.com/photo-1583147061993-f75642d915a8?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMzN8MHwxfHNlYXJjaHwyfHxjaW5lbWF0aWMlMjBtZW1vcnklMjBwaG90b2dyYXBofGVufDB8fHx8MTc4MTUzMDY4OHww&ixlib=rb-4.1.0&q=85";
const AI_IMG =
  "https://images.pexels.com/photos/10325707/pexels-photo-10325707.png?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940";
const CAMERA_IMG =
  "https://images.unsplash.com/photo-1628657485319-5865d0f2791d?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMzN8MHwxfHNlYXJjaHwxfHxjaW5lbWF0aWMlMjBtZW1vcnklMjBwaG90b2dyYXBofGVufDB8fHx8MTc4MTUzMDY4N3ww&ixlib=rb-4.1.0&q=85";

export default function Landing() {
  const [scrolled, setScrolled] = useState(false);
  if (typeof window !== "undefined") {
    window.onscroll = () => setScrolled(window.scrollY > 30);
  }

  return (
    <div className="min-h-screen bg-[#0A0908] text-[#F4F0EB] overflow-x-hidden">
      {/* Header */}
      <header
        data-testid="landing-header"
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled ? "backdrop-blur-xl bg-[#0A0908]/80 border-b border-white/10" : ""
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-8 flex items-center justify-between h-20">
          <Link to="/" data-testid="landing-logo" className="flex items-center gap-2.5 group">
            <span className="text-[#D4AF37] text-2xl font-serif italic">✦</span>
            <span className="font-serif text-2xl tracking-tight">LifeReplay</span>
          </Link>
          <nav className="hidden md:flex items-center gap-9 text-sm text-[#A3A09A]">
            <a href="#features" className="hover:text-[#F4F0EB] transition-colors">Features</a>
            <a href="#how" className="hover:text-[#F4F0EB] transition-colors">How it works</a>
            <a href="#pricing" className="hover:text-[#F4F0EB] transition-colors">Pricing</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              data-testid="header-login-link"
              className="text-sm text-[#A3A09A] hover:text-[#F4F0EB] transition-colors px-3 py-2"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              data-testid="header-register-link"
              className="text-sm bg-[#D4AF37] text-[#0A0908] font-medium px-4 py-2 rounded-full hover:bg-[#F0C74A] glow-gold transition-all"
            >
              Begin
            </Link>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="relative min-h-screen flex items-center pt-20 grain">
        <div className="absolute inset-0">
          <img src={HERO_IMG} alt="" className="w-full h-full object-cover opacity-50" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A0908] via-[#0A0908]/85 to-[#0A0908]/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0908] via-transparent to-[#0A0908]/40" />
        </div>
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8 py-32 w-full">
          <div className="max-w-3xl">
            <div className="animate-up" style={{ animationDelay: "0.1s" }}>
              <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-8">
                <span className="w-8 h-px bg-[#D4AF37]" />
                Memory Intelligence · v2
              </span>
            </div>
            <h1
              data-testid="hero-headline"
              className="font-serif text-5xl sm:text-6xl lg:text-7xl leading-[0.95] tracking-tight mb-6 animate-up"
              style={{ animationDelay: "0.25s" }}
            >
              Your life. <br />
              <em className="text-[#D4AF37] not-italic">Remembered</em>{" "}
              <span className="italic font-light">forever.</span>
            </h1>
            <p
              className="text-xl text-[#A3A09A] max-w-xl leading-relaxed mb-10 animate-up"
              style={{ animationDelay: "0.4s" }}
            >
              A cinematic vault for the moments that made you. Write, capture, and converse
              with an AI that has read every chapter of your life.
            </p>
            <div className="flex items-center gap-4 animate-up" style={{ animationDelay: "0.55s" }}>
              <Link
                to="/register"
                data-testid="hero-cta-button"
                className="group inline-flex items-center gap-2 bg-[#D4AF37] text-[#0A0908] px-7 py-3.5 rounded-full font-medium hover:bg-[#F0C74A] glow-gold transition-all"
              >
                Start your archive
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <a
                href="#features"
                data-testid="hero-secondary-link"
                className="text-sm text-[#A3A09A] hover:text-[#F4F0EB] underline underline-offset-4 decoration-[#D4AF37]/30 hover:decoration-[#D4AF37] transition-all px-3 py-3.5"
              >
                See what's inside
              </a>
            </div>
          </div>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-xs text-[#7A7670] tracking-[0.3em] uppercase">
          Scroll
        </div>
      </section>

      {/* FEATURE BENTO */}
      <section id="features" className="py-32 relative">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="max-w-2xl mb-20">
            <span className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-4 block">
              Four pillars
            </span>
            <h2 className="font-serif text-4xl sm:text-5xl leading-tight">
              Not another journal. <em className="text-[#D4AF37]">A living archive</em> of you.
            </h2>
          </div>

          <div className="grid grid-cols-12 gap-6 auto-rows-[180px]">
            {/* Timeline */}
            <div className="col-span-12 md:col-span-7 row-span-2 relative rounded-2xl border border-white/5 overflow-hidden group bg-[#141311]">
              <img src={TIMELINE_IMG} alt="" className="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:opacity-40 transition-opacity duration-700" />
              <div className="absolute inset-0 bg-gradient-to-tr from-[#0A0908] via-[#0A0908]/70 to-transparent" />
              <div className="relative h-full p-8 flex flex-col justify-end">
                <BookHeart className="w-7 h-7 text-[#D4AF37] mb-4" strokeWidth={1.5} />
                <h3 className="font-serif text-3xl mb-2">A timeline that breathes</h3>
                <p className="text-[#A3A09A] max-w-md">
                  Every memory anchored in time. Scroll through years. Tag moods. Watch your life
                  unfold like a film reel of moments worth keeping.
                </p>
              </div>
            </div>

            {/* AI Chat */}
            <div className="col-span-12 md:col-span-5 row-span-2 relative rounded-2xl border border-white/5 overflow-hidden bg-[#141311] group">
              <img src={AI_IMG} alt="" className="absolute inset-0 w-full h-full object-cover opacity-25 group-hover:opacity-35 transition-opacity duration-700" />
              <div className="absolute inset-0 bg-gradient-to-b from-[#0A0908]/40 via-[#0A0908]/80 to-[#0A0908]" />
              <div className="relative h-full p-8 flex flex-col justify-end">
                <MessagesSquare className="w-7 h-7 text-[#D4AF37] mb-4" strokeWidth={1.5} />
                <h3 className="font-serif text-3xl mb-2">Talk to your past self</h3>
                <p className="text-[#A3A09A]">
                  An AI companion that's read every memory you've written. Ask it what shaped you.
                  It remembers, even when you don't.
                </p>
              </div>
            </div>

            {/* Search */}
            <div className="col-span-6 md:col-span-4 relative rounded-2xl border border-white/5 bg-[#141311] p-6 hover:border-[#D4AF37]/30 transition-all duration-500">
              <Search className="w-6 h-6 text-[#D4AF37] mb-3" strokeWidth={1.5} />
              <h3 className="font-serif text-xl mb-1">Find anything</h3>
              <p className="text-sm text-[#A3A09A]">Search across years by mood, place, person, or feeling.</p>
            </div>

            {/* Photos */}
            <div className="col-span-6 md:col-span-4 relative rounded-2xl border border-white/5 bg-[#141311] p-6 hover:border-[#D4AF37]/30 transition-all duration-500">
              <Camera className="w-6 h-6 text-[#D4AF37] mb-3" strokeWidth={1.5} />
              <h3 className="font-serif text-xl mb-1">Photo memory</h3>
              <p className="text-sm text-[#A3A09A]">Attach a photograph to anchor each moment.</p>
            </div>

            {/* Tags / mood */}
            <div className="col-span-12 md:col-span-4 relative rounded-2xl border border-white/5 bg-[#141311] p-6 hover:border-[#D4AF37]/30 transition-all duration-500">
              <Tag className="w-6 h-6 text-[#D4AF37] mb-3" strokeWidth={1.5} />
              <h3 className="font-serif text-xl mb-1">Tagged & textured</h3>
              <p className="text-sm text-[#A3A09A]">Moods, people, places. Your story, organized softly.</p>
            </div>
          </div>
        </div>
      </section>

      {/* HOW */}
      <section id="how" className="py-32 relative">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 grid md:grid-cols-2 gap-16 items-center">
          <div className="relative rounded-2xl overflow-hidden border border-white/5">
            <img src={CAMERA_IMG} alt="" className="w-full h-[520px] object-cover" />
            <div className="absolute inset-0 bg-gradient-to-tr from-[#0A0908]/60 to-transparent" />
          </div>
          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-4 block">
              How it works
            </span>
            <h2 className="font-serif text-4xl sm:text-5xl leading-tight mb-12">
              Three small acts. <br />
              <em>One enormous archive.</em>
            </h2>
            <ol className="space-y-10">
              {[
                { n: "01", t: "Write a memory", d: "A sentence. A paragraph. A whole afternoon. There's no wrong size." },
                { n: "02", t: "Anchor it", d: "Date it. Mood it. Tag the people who were there. Add a photograph if you have one." },
                { n: "03", t: "Replay it", d: "Years later, ask the AI: \"What was I most grateful for in 2024?\" It will tell you." },
              ].map((s) => (
                <li key={s.n} className="flex gap-6 group">
                  <span className="font-serif text-3xl text-[#D4AF37] w-12 shrink-0">{s.n}</span>
                  <div>
                    <h3 className="font-serif text-2xl mb-1 group-hover:text-[#D4AF37] transition-colors">{s.t}</h3>
                    <p className="text-[#A3A09A] max-w-md">{s.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="py-32 border-t border-white/5">
        <div className="max-w-5xl mx-auto px-6 lg:px-8 text-center">
          <span className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-4 block">Pricing</span>
          <h2 className="font-serif text-4xl sm:text-5xl mb-3">Simple. Forever.</h2>
          <p className="text-[#A3A09A] mb-16">Free during early access. Your memories belong to you.</p>
          <div className="grid sm:grid-cols-2 gap-6 max-w-3xl mx-auto">
            <div className="border border-white/10 rounded-2xl p-10 text-left bg-[#141311]">
              <h3 className="font-serif text-2xl mb-1">Keeper</h3>
              <p className="text-[#A3A09A] text-sm mb-6">For starting your archive</p>
              <div className="font-serif text-5xl mb-6">Free</div>
              <ul className="space-y-3 text-sm text-[#A3A09A]">
                <li>Unlimited memories</li>
                <li>AI chat with your memories</li>
                <li>Photo attachments</li>
                <li>Mood & tag organization</li>
              </ul>
            </div>
            <div className="border border-[#D4AF37]/40 rounded-2xl p-10 text-left bg-gradient-to-br from-[#141311] to-[#1F1D1A] relative glow-gold">
              <span className="absolute top-4 right-4 text-[10px] uppercase tracking-widest text-[#D4AF37] border border-[#D4AF37]/40 px-2 py-1 rounded-full">
                Coming soon
              </span>
              <h3 className="font-serif text-2xl mb-1">Heirloom</h3>
              <p className="text-[#A3A09A] text-sm mb-6">A legacy edition</p>
              <div className="font-serif text-5xl mb-6">
                $9<span className="text-base text-[#A3A09A]">/mo</span>
              </div>
              <ul className="space-y-3 text-sm text-[#A3A09A]">
                <li>Everything in Keeper</li>
                <li>Voice notes & transcription</li>
                <li>Export to PDF book</li>
                <li>Time capsule emails</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-32 relative grain">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <Sparkles className="w-8 h-8 text-[#D4AF37] mx-auto mb-6" strokeWidth={1.5} />
          <h2 className="font-serif text-4xl sm:text-6xl mb-6 leading-tight">
            The story you'll wish you'd written. <br />
            <em className="text-[#D4AF37]">Start it tonight.</em>
          </h2>
          <Link
            to="/register"
            data-testid="footer-cta-button"
            className="inline-flex items-center gap-2 bg-[#D4AF37] text-[#0A0908] px-8 py-4 rounded-full font-medium hover:bg-[#F0C74A] glow-gold transition-all"
          >
            Begin your archive <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-white/5 py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row gap-4 items-center justify-between text-sm text-[#7A7670]">
          <div className="font-serif">✦ LifeReplay AI · {new Date().getFullYear()}</div>
          <div>Made with reverence for the moments that made you.</div>
        </div>
      </footer>
    </div>
  );
}
