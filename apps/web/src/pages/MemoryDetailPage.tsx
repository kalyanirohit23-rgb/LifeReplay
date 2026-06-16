import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { Memory } from "@lifereplay/shared";
import { api, ApiClientError } from "../api/client";

export function MemoryDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [memory, setMemory] = useState<Memory | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    api
      .getMemory(id)
      .then(setMemory)
      .catch((err) =>
        setError(err instanceof ApiClientError ? err.message : "Could not load memory"),
      );
  }, [id]);

  async function onDelete() {
    if (!id || !confirm("Delete this memory? This cannot be undone.")) return;
    await api.deleteMemory(id);
    navigate("/");
  }

  if (error) return <p className="rounded-md bg-red-50 p-3 text-sm text-red-600">{error}</p>;
  if (!memory) return <p className="text-slate-500">Loading…</p>;

  return (
    <article className="space-y-4">
      <button onClick={() => navigate(-1)} className="text-sm text-slate-500 hover:underline">
        ← Back
      </button>
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{memory.title}</h1>
          <p className="text-sm text-slate-500">
            {new Date(memory.occurredAt).toLocaleDateString(undefined, {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
            {memory.location ? ` · ${memory.location}` : ""}
          </p>
        </div>
        <button
          onClick={onDelete}
          className="rounded-md border border-red-200 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50"
        >
          Delete
        </button>
      </header>

      {memory.description && <p className="whitespace-pre-wrap text-slate-700">{memory.description}</p>}

      {memory.tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {memory.tags.map((t) => (
            <span key={t} className="rounded-full bg-brand-50 px-2 py-0.5 text-xs text-brand-700">
              #{t}
            </span>
          ))}
        </div>
      )}

      {memory.media.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {memory.media.map((m) => (
            <div key={m.id} className="overflow-hidden rounded-lg border border-slate-200">
              {m.type === "IMAGE" && <img src={m.url} alt="" className="w-full object-cover" />}
              {m.type === "VIDEO" && <video src={m.url} controls className="w-full" />}
              {m.type === "AUDIO" && <audio src={m.url} controls className="w-full p-2" />}
              {m.type === "DOCUMENT" && (
                <a href={m.url} className="block p-3 text-sm text-brand-600 hover:underline">
                  Download attachment
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </article>
  );
}
