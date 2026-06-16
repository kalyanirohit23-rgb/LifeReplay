import { Link } from "react-router-dom";
import type { Memory } from "@lifereplay/shared";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function MemoryCard({ memory }: { memory: Memory }) {
  const cover = memory.media.find((m) => m.type === "IMAGE");
  return (
    <Link
      to={`/memories/${memory.id}`}
      className="block overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:shadow-md"
    >
      {cover && (
        <img
          src={cover.thumbnailUrl ?? cover.url}
          alt={memory.title}
          className="h-44 w-full object-cover"
          loading="lazy"
        />
      )}
      <div className="space-y-1 p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-semibold text-slate-900">{memory.title}</h3>
          <time className="shrink-0 text-xs text-slate-400">{formatDate(memory.occurredAt)}</time>
        </div>
        {memory.location && <p className="text-xs text-slate-500">{memory.location}</p>}
        {memory.description && (
          <p className="line-clamp-2 text-sm text-slate-600">{memory.description}</p>
        )}
        {memory.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-1">
            {memory.tags.map((t) => (
              <span key={t} className="rounded-full bg-brand-50 px-2 py-0.5 text-xs text-brand-700">
                #{t}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
