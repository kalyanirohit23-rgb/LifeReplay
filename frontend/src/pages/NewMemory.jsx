import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Camera, X, ArrowLeft, Sparkles } from "lucide-react";
import VoiceRecorder from "@/components/VoiceRecorder";

const MOODS = ["joyful", "peaceful", "bittersweet", "nostalgic", "proud", "melancholic", "grateful"];
const MOOD_COLOR = {
  joyful: "#F0C74A",
  peaceful: "#8C9B86",
  bittersweet: "#B85C38",
  nostalgic: "#D4AF37",
  proud: "#F0C74A",
  melancholic: "#7A7670",
  grateful: "#D4AF37",
};

export default function NewMemory() {
  const navigate = useNavigate();
  const fileRef = useRef();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [memoryDate, setMemoryDate] = useState(new Date().toISOString().slice(0, 10));
  const [mood, setMood] = useState("nostalgic");
  const [tagsInput, setTagsInput] = useState("");
  const [photo, setPhoto] = useState(null);
  const [voice, setVoice] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const onFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 4 * 1024 * 1024) {
      toast.error("Photo must be under 4MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => setPhoto(ev.target.result);
    reader.readAsDataURL(f);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      toast.error("Title and memory are required");
      return;
    }
    setSubmitting(true);
    try {
      const tags = tagsInput.split(",").map((t) => t.trim()).filter(Boolean);
      const { data } = await api.post("/memories", {
        title: title.trim(),
        content: content.trim(),
        memory_date: memoryDate,
        mood,
        tags,
        photo_url: photo,
        voice,
      });
      toast.success("Memory saved");
      navigate(`/app/memory/${data.id}`);
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Could not save");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="px-6 lg:px-12 py-12 max-w-3xl">
      <button
        onClick={() => navigate(-1)}
        data-testid="new-memory-back-button"
        className="text-sm text-[#A3A09A] hover:text-[#F4F0EB] flex items-center gap-2 mb-8 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <h1 className="font-serif text-4xl mb-2">A new memory</h1>
      <p className="text-[#A3A09A] mb-10">Write it down. Even small ones matter.</p>

      <form onSubmit={submit} className="space-y-7" data-testid="new-memory-form">
        <div>
          <label className="text-xs uppercase tracking-[0.2em] text-[#7A7670] block mb-2">Title</label>
          <input
            data-testid="memory-title-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="A summer afternoon in Lisbon"
            className="w-full bg-[#141311] border border-white/10 rounded-lg px-4 py-3 text-[#F4F0EB] focus:outline-none focus:border-[#D4AF37]/60 text-lg"
          />
        </div>

        <div>
          <label className="text-xs uppercase tracking-[0.2em] text-[#7A7670] block mb-2">The memory</label>
          <textarea
            data-testid="memory-content-input"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            rows={10}
            placeholder="Write as much or as little as you want. The smells, the light, what was said..."
            className="w-full bg-[#141311] border border-white/10 rounded-lg px-4 py-3 text-[#F4F0EB] focus:outline-none focus:border-[#D4AF37]/60 resize-y leading-relaxed"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-[#7A7670] block mb-2">When</label>
            <input
              data-testid="memory-date-input"
              type="date"
              value={memoryDate}
              onChange={(e) => setMemoryDate(e.target.value)}
              required
              className="w-full bg-[#141311] border border-white/10 rounded-lg px-4 py-3 text-[#F4F0EB] focus:outline-none focus:border-[#D4AF37]/60"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-[#7A7670] block mb-2">Tags (comma separated)</label>
            <input
              data-testid="memory-tags-input"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="family, summer, lisbon"
              className="w-full bg-[#141311] border border-white/10 rounded-lg px-4 py-3 text-[#F4F0EB] focus:outline-none focus:border-[#D4AF37]/60"
            />
          </div>
        </div>

        <div>
          <label className="text-xs uppercase tracking-[0.2em] text-[#7A7670] block mb-3">Mood</label>
          <div className="flex flex-wrap gap-2" data-testid="memory-mood-picker">
            {MOODS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMood(m)}
                data-testid={`mood-option-${m}`}
                className={`px-4 py-2 rounded-full text-sm capitalize transition-all border ${
                  mood === m
                    ? "border-[#D4AF37] text-[#D4AF37] bg-[#D4AF37]/10"
                    : "border-white/10 text-[#A3A09A] hover:border-white/30 hover:text-[#F4F0EB]"
                }`}
                style={mood === m ? { boxShadow: `0 0 16px ${MOOD_COLOR[m]}33` } : {}}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs uppercase tracking-[0.2em] text-[#7A7670] block mb-3">Photograph (optional)</label>
          {photo ? (
            <div className="relative inline-block">
              <img src={photo} alt="" className="max-h-64 rounded-lg border border-white/10" />
              <button
                type="button"
                onClick={() => setPhoto(null)}
                data-testid="memory-photo-remove"
                className="absolute top-2 right-2 w-8 h-8 bg-[#0A0908]/80 backdrop-blur rounded-full border border-white/20 flex items-center justify-center hover:bg-[#0A0908]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              data-testid="memory-photo-upload"
              className="flex items-center gap-3 px-5 py-3 border border-dashed border-white/15 rounded-lg text-[#A3A09A] hover:border-[#D4AF37]/40 hover:text-[#F4F0EB] transition-all"
            >
              <Camera className="w-4 h-4" /> Attach a photo
            </button>
          )}
          <input ref={fileRef} type="file" accept="image/*" onChange={onFile} className="hidden" />
        </div>

        <div>
          <label className="text-xs uppercase tracking-[0.2em] text-[#7A7670] block mb-3">Voice note (optional)</label>
          <VoiceRecorder value={voice} onChange={setVoice} />
        </div>

        <div className="pt-4 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-6 py-3 rounded-full text-sm text-[#A3A09A] hover:text-[#F4F0EB] transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            data-testid="memory-save-button"
            className="inline-flex items-center gap-2 bg-[#D4AF37] text-[#0A0908] px-7 py-3 rounded-full font-medium hover:bg-[#F0C74A] glow-gold disabled:opacity-50 transition-all"
          >
            {submitting ? <div className="spinner" /> : <><Sparkles className="w-4 h-4" /> Save memory</>}
          </button>
        </div>
      </form>
    </div>
  );
}
