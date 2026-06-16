import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { api, ApiClientError } from "../api/client";

export function NewMemoryPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [occurredAt, setOccurredAt] = useState(() => new Date().toISOString().slice(0, 10));
  const [location, setLocation] = useState("");
  const [tags, setTags] = useState("");
  const [files, setFiles] = useState<FileList | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const memory = await api.createMemory({
        title,
        description: description || null,
        occurredAt: new Date(occurredAt).toISOString(),
        location: location || null,
        tags: tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      });
      if (files) {
        for (const file of Array.from(files)) {
          await api.uploadMedia(memory.id, file);
        }
      }
      navigate(`/memories/${memory.id}`);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Could not create memory");
    } finally {
      setBusy(false);
    }
  }

  const field = "mt-1 w-full rounded-md border border-slate-300 px-3 py-2";

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="mb-4 text-xl font-bold text-slate-900">New memory</h1>
      <form onSubmit={onSubmit} className="space-y-4 rounded-xl bg-white p-6 shadow">
        {error && <p className="rounded-md bg-red-50 p-2 text-sm text-red-600">{error}</p>}
        <label className="block text-sm">
          <span className="text-slate-700">Title</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} className={field} required />
        </label>
        <label className="block text-sm">
          <span className="text-slate-700">Description</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className={field}
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="text-slate-700">Date</span>
            <input
              type="date"
              value={occurredAt}
              onChange={(e) => setOccurredAt(e.target.value)}
              className={field}
              required
            />
          </label>
          <label className="block text-sm">
            <span className="text-slate-700">Location</span>
            <input value={location} onChange={(e) => setLocation(e.target.value)} className={field} />
          </label>
        </div>
        <label className="block text-sm">
          <span className="text-slate-700">Tags (comma-separated)</span>
          <input
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="family, summer, beach"
            className={field}
          />
        </label>
        <label className="block text-sm">
          <span className="text-slate-700">Photos / videos</span>
          <input
            type="file"
            multiple
            accept="image/*,video/*,audio/*"
            onChange={(e) => setFiles(e.target.files)}
            className="mt-1 w-full text-sm"
          />
        </label>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-md border border-slate-200 px-4 py-2 text-sm text-slate-600"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {busy ? "Saving…" : "Save memory"}
          </button>
        </div>
      </form>
    </div>
  );
}
