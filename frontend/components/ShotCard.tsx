"use client";

import { Shot } from "@/lib/types";
import { fileUrl } from "@/lib/api";

const statusLabel: Record<string, { text: string; className: string }> = {
  draft: { text: "Draft", className: "bg-neutral-100 text-neutral-600" },
  prompt_ready: { text: "Prompt siap", className: "bg-blue-50 text-blue-700" },
  generated: { text: "Gambar siap", className: "bg-green-50 text-green-700" },
  approved: { text: "Approved", className: "bg-purple-50 text-purple-700" },
};

export default function ShotCard({
  shot,
  index,
  onClick,
  onDelete,
}: {
  shot: Shot;
  index: number;
  onClick: () => void;
  onDelete: () => void;
}) {
  const imgPath = shot.generated_image_path || shot.reference_image_path;
  const imgUrl = fileUrl(imgPath);
  const status = statusLabel[shot.status] || statusLabel.draft;

  return (
    <div className="card overflow-hidden group relative">
      <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        className="absolute top-2 right-2 z-10 bg-white/90 rounded-full w-6 h-6 text-xs text-red-500 opacity-0 group-hover:opacity-100 transition hover:bg-red-50"
        title="Hapus shot"
      >
        ✕
      </button>

      <div
        onClick={onClick}
        className="aspect-[9/16] bg-neutral-100 relative cursor-pointer flex items-center justify-center"
      >
        {imgUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imgUrl} alt={shot.title} className="w-full h-full object-cover" />
        ) : (
          <span className="text-neutral-300 text-xs px-4 text-center">
            Belum ada gambar preview
          </span>
        )}
        <span className="absolute top-2 left-2 bg-black/60 text-white text-[11px] px-2 py-0.5 rounded-full">
          #{index + 1} · {shot.segment}
        </span>
      </div>

      <div onClick={onClick} className="p-3 cursor-pointer">
        <p className="text-sm font-medium line-clamp-1">{shot.title || "(tanpa judul)"}</p>
        <p className="text-xs text-neutral-500 line-clamp-2 mt-1">
          {shot.visual_description || "Belum ada deskripsi visual"}
        </p>
        <div className="flex items-center justify-between mt-2">
          <span className="text-[11px] text-neutral-400">{shot.duration_seconds}s</span>
          <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${status.className}`}>
            {status.text}
          </span>
        </div>
      </div>
    </div>
  );
}
