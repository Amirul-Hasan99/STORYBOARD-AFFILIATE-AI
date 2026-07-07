import Link from "next/link";
import { Project } from "@/lib/types";

const platformLabel: Record<string, string> = {
  tiktok: "TikTok",
  shopee: "Shopee Video",
  tiktok_shopee: "TikTok + Shopee",
  instagram: "Instagram",
};

export default function ProjectCard({ project }: { project: Project }) {
  return (
    <Link
      href={`/project/${project.id}`}
      className="card p-4 hover:shadow-md hover:border-brand-300 transition block"
    >
      <div className="flex items-start justify-between">
        <h3 className="font-semibold text-neutral-900 line-clamp-1">{project.name}</h3>
        <span className="text-[11px] px-2 py-0.5 rounded-full bg-brand-50 text-brand-700 font-medium">
          {platformLabel[project.platform] || project.platform}
        </span>
      </div>
      {project.product_name && (
        <p className="text-sm text-neutral-500 mt-1 line-clamp-1">
          Produk: {project.product_name}
        </p>
      )}
      <p className="text-xs text-neutral-400 mt-3">{project.shot_count} shot</p>
    </Link>
  );
}
