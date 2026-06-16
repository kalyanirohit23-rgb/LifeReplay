import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { ArrowLeft, Trash2, Pencil, Save, X } from "lucide-react";
import VoiceRecorder from "@/components/VoiceRecorder";

const MOODS = ["joyful", "peaceful", "bittersweet", "nostalgic", "proud", "melancholic", "grateful"];

export default function MemoryDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [memory, setMemory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get(`/memories/${id}`);
        setMemory(data);
        setForm(data);
      } catch {
        toast.error("Memory not found");
        navigate("/app/timeline");
      } finally {
        setLoading(false);
      }
    })();
  }, [id, navigate]);

  const save = async () => {
    try {
      const tags = typeof form.tags === "string" ? form.tags.split(",").map((s) => s.trim()).filter(Boolean) : form.tags;
      const { data } = await api.patch(`/memories/${id}`, {
        title: form.title,
        content: form.content,
        memory_date: form.memory_date,
        mood: form.mood,
        tags,
        voice: form.voice ?? null,
      });
      setMemory(data);
      setForm(data);
      setEditing(false);
      toast.success("Memory updated");
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Could not save");
    }
  };

  const remove = async () => {
    if (!window.confirm("Delete this memory forever?")) return;
    try {
      await api.delete(`/memories/${id}`);
      toast.success("Memory deleted");
      navigate("/app/timeline");
    } catch {
      toast.error("Could not delete");
    }
  };

  if (loading) return <div className="p-12"><div className="spinner" /></div>;
  if (!memory) return null;

  return (
    <div className="px-6 lg:px-12 py-12 max-w-3xl">
      <div className="flex items-center justify-between mb-8">
        <Link to="/app/timeline" data-testid="memory-back-link" className="text-sm text-[#A3A09A] hover:text-[#F4F0EB] flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" /> Timeline
        </Link>
        <div className="flex gap-2">
          {editing ? (
            <>
              <button
                onClick={() => { setEditing(false); setForm(memory); }}
                data-testid="memory-edit-cancel"
                className="px-4 py-2 rounded-full text-sm text-[#A3A09A] hover:text-[#F4F0EB] flex items-center gap-1"
              >
                <X className="w-4 h-4" /> Cancel
              </button>
              <button
                onClick={save}
                data-testid="memory-edit-save"
                className="px-4 py-2 rounded-full bg-[#D4AF37] text-[#0A0908] text-sm font-medium hover:bg-[#F0C74A] flex items-center gap-1"
              >
                <Save className="w-4 h-4" /> Save
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setEditing(true)}
                data-testid="memory-edit-button"
                className="px-4 py-2 rounded-full text-sm text-[#A3A09A] hover:text-[#F4F0EB] border border-white/10 flex items-center gap-1"
              >
                <Pencil className="w-4 h-4" /> Edit
              </button>
              <button
                onClick={remove}
                data-testid="memory-delete-button"
                className="px-4 py-2 rounded-full text-sm text-[#B85C38] hover:bg-[#B85C38]/10 border border-[#B85C38]/30 flex items-center gap-1"
              >
                <Trash2 className="w-4 h-4" /> Delete
              </button>
            </>
          )}
        </div>
      </div>

      {memory.photo_url && (
        <div className="mb-8 rounded-2xl overflow-hidden border border-white/5">
          <img src={memory.photo_url} alt={memory.title} className="w-full max-h-[480px] object-cover" />
        </div>
      )}

      {editing ? (
        <div className="space-y-5">
          <input
            value={form.title || ""}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            data-testid="edit-title-input"
            className="w-full bg-[#141311] border border-white/10 rounded-lg px-4 py-3 text-2xl font-serif"
          />
          <div className="grid sm:grid-cols-2 gap-4">
            <input
              type="date"
              value={form.memory_date || ""}
              onChange={(e) => setForm({ ...form, memory_date: e.target.value })}
              data-testid="edit-date-input"
              className="bg-[#141311] border border-white/10 rounded-lg px-4 py-3"
            />
            <select
              value={form.mood || "nostalgic"}
              onChange={(e) => setForm({ ...form, mood: e.target.value })}
              data-testid="edit-mood-select"
              className="bg-[#141311] border border-white/10 rounded-lg px-4 py-3 capitalize"
            >
              {MOODS.map((m) => (
                <option key={m} value={m} className="capitalize">{m}</option>
              ))}
            </select>
          </div>
          <input
            value={Array.isArray(form.tags) ? form.tags.join(", ") : form.tags || ""}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
            placeholder="Tags, comma separated"
            data-testid="edit-tags-input"
            className="w-full bg-[#141311] border border-white/10 rounded-lg px-4 py-3"
          />
          <textarea
            value={form.content || ""}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            rows={12}
            data-testid="edit-content-input"
            className="w-full bg-[#141311] border border-white/10 rounded-lg px-4 py-3 leading-relaxed"
          />
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-[#7A7670] block mb-3">Voice note</label>
            <VoiceRecorder value={form.voice} onChange={(v) => setForm({ ...form, voice: v })} />
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-3 text-sm text-[#A3A09A] mb-3">
            <span>{memory.memory_date}</span>
            <span>·</span>
            <span className="capitalize text-[#D4AF37]">{memory.mood}</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl mb-6 leading-tight" data-testid="memory-title-display">{memory.title}</h1>
          {memory.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-8">
              {memory.tags.map((t) => (
                <span key={t} className="text-xs px-3 py-1 rounded-full bg-[#1F1D1A] text-[#A3A09A] border border-white/5">
                  #{t}
                </span>
              ))}
            </div>
          )}
          <p className="prose-memory text-lg" data-testid="memory-content-display">{memory.content}</p>
          {memory.voice && (
            <div className="mt-8">
              <VoiceRecorder value={memory.voice} onChange={() => {}} readOnly />
            </div>
          )}
        </>
      )}
    </div>
  );
}
