"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRequireAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { Project } from "@/lib/types";
import Navbar from "@/components/Navbar";
import ProjectCard from "@/components/ProjectCard";

export default function DashboardPage() {
  const { user, loading } = useRequireAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (loading) return;
    api
      .get<Project[]>("/projects")
      .then(setProjects)
      .finally(() => setFetching(false));
  }, [loading]);

  if (loading) return null;

  return (
    <div className="min-h-screen">
      <Navbar userName={user?.name} />
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">Project Storyboard</h1>
            <p className="text-neutral-500 text-sm">
              Kelola storyboard konten affiliate TikTok & Shopee kamu
            </p>
          </div>
          <Link href="/dashboard/new" className="btn-primary">
            + Project Baru
          </Link>
        </div>

        {fetching ? (
          <p className="text-neutral-400">Memuat project...</p>
        ) : projects.length === 0 ? (
          <div className="card p-10 text-center text-neutral-500">
            Belum ada project. Klik <b>+ Project Baru</b> untuk mulai bikin storyboard pertama kamu.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
