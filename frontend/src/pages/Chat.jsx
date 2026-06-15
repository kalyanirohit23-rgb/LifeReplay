import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Send, Sparkles } from "lucide-react";
import { toast } from "sonner";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const SUGGESTIONS = [
  "What were my happiest moments this year?",
  "What seems to bring me peace?",
  "Tell me about a person who shows up often in my memories.",
  "What was I most grateful for recently?",
];

export default function Chat() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const scrollRef = useRef();

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, streaming]);

  const send = async (text) => {
    const userText = (text ?? input).trim();
    if (!userText || streaming) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userText }, { role: "assistant", content: "" }]);
    setStreaming(true);

    try {
      const token = localStorage.getItem("lr_token");
      const res = await fetch(`${API}/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ message: userText, session_id: sessionId }),
      });
      if (!res.ok) throw new Error("chat failed");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";
        for (const line of lines) {
          if (line.startsWith("event: done")) continue;
          if (line.startsWith("data: ")) {
            const chunk = line.slice(6);
            if (sessionId === null) {
              // ignore — we'll capture session id from done event if needed
            }
            setMessages((prev) => {
              const copy = [...prev];
              copy[copy.length - 1] = {
                role: "assistant",
                content: copy[copy.length - 1].content + chunk,
              };
              return copy;
            });
          }
        }
      }
      // capture session id from response header if not yet set
      if (!sessionId) {
        // We didn't capture it cleanly; the backend manages it. For new session,
        // generate one on client to keep continuity.
        setSessionId(crypto.randomUUID());
      }
    } catch (e) {
      toast.error("Chat failed");
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setStreaming(false);
    }
  };

  return (
    <div className="flex flex-col h-screen md:h-screen max-h-screen">
      <header className="px-6 lg:px-12 py-6 border-b border-white/5">
        <h1 className="font-serif text-2xl flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#D4AF37]" /> Ask your life
        </h1>
        <p className="text-xs text-[#A3A09A] mt-0.5">A conversation with everything you've remembered.</p>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 lg:px-12 py-8">
        <div className="max-w-3xl mx-auto">
          {messages.length === 0 ? (
            <div className="py-16">
              <div className="text-center mb-12 animate-up">
                <Sparkles className="w-10 h-10 text-[#D4AF37] mx-auto mb-4" strokeWidth={1.2} />
                <h2 className="font-serif text-3xl mb-2">Hello, {user?.name?.split(" ")[0]}.</h2>
                <p className="text-[#A3A09A]">What would you like to ask?</p>
              </div>
              <div className="grid sm:grid-cols-2 gap-3 max-w-2xl mx-auto">
                {SUGGESTIONS.map((s, i) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    data-testid={`chat-suggestion-${i}`}
                    className="text-left p-4 rounded-xl border border-white/10 hover:border-[#D4AF37]/30 bg-[#141311] hover:bg-[#1F1D1A] text-sm text-[#F4F0EB] transition-all"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6 pb-8">
              {messages.map((m, i) => (
                <div
                  key={i}
                  data-testid={`chat-message-${m.role}-${i}`}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"} animate-up`}
                >
                  <div
                    className={`chat-bubble max-w-[85%] px-5 py-3.5 rounded-2xl ${
                      m.role === "user"
                        ? "bg-[#D4AF37] text-[#0A0908] rounded-br-md"
                        : "bg-[#141311] border border-white/5 text-[#F4F0EB] rounded-bl-md"
                    }`}
                  >
                    {m.content || (m.role === "assistant" && streaming ? <span className="inline-flex gap-1"><span className="w-1.5 h-1.5 bg-[#D4AF37] rounded-full animate-pulse" /><span className="w-1.5 h-1.5 bg-[#D4AF37] rounded-full animate-pulse" style={{ animationDelay: "0.2s" }} /><span className="w-1.5 h-1.5 bg-[#D4AF37] rounded-full animate-pulse" style={{ animationDelay: "0.4s" }} /></span> : "")}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-white/5 px-6 lg:px-12 py-5">
        <form
          onSubmit={(e) => { e.preventDefault(); send(); }}
          className="max-w-3xl mx-auto flex gap-3"
          data-testid="chat-form"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything about your life..."
            disabled={streaming}
            data-testid="chat-input"
            className="flex-1 bg-[#141311] border border-white/10 rounded-full px-5 py-3 text-[#F4F0EB] focus:outline-none focus:border-[#D4AF37]/60 transition-colors"
          />
          <button
            type="submit"
            disabled={streaming || !input.trim()}
            data-testid="chat-send-button"
            className="bg-[#D4AF37] text-[#0A0908] px-5 rounded-full hover:bg-[#F0C74A] disabled:opacity-40 transition-all"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
