"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { useRequireAuth } from "@/lib/auth";
import { api, API_URL } from "@/lib/api";
import { Project, Shot } from "@/lib/types";
import Navbar from "@/components/Navbar";
import ShotCard from "@/components/ShotCard";
import ShotEditorModal from "@/components/ShotEditorModal";

export default function ProjectEditorPage() {
  const { user, loading } = useRequireAuth();
  const params = useParams<{ id: string }>();
  const projectId = params.id;

  const [project, setProject] = useState<Project | null>(null);
  const [shots, setShots] = useState<Shot[]>([]);
  const [activeShot, setActiveShot] = useState<Shot | null>(null);
  const [fetching, setFetching] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (loading) return;
    Promise.all([
      api.get<Project>(`/projects/${projectId}`),
      api.get<Shot[]>(`/projects/${projectId}/shots`),
    ])
      .then(([p, s]) => {
        setProject(p);
        setShots(s);
      })
      .finally(() => setFetching(false));
  }, [loading, projectId]);

  async function addShot() {
    const newShot = await api.post<Shot>(`/projects/${projectId}/shots`, {
      segment: "Custom",
      title: "Shot baru",
      duration_seconds: 3,
    });
    setShots((prev) => [...prev, newShot]);
    setActiveShot(newShot);
  }

  async function deleteShot(shotId: string) {
    if (!confirm("Hapus shot ini?")) return;
    await api.del(`/projects/${projectId}/shots/${shotId}`);
    setShots((prev) => prev.filter((s) => s.id !== shotId));
  }

  function updateShotInList(updated: Shot) {
    setShots((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
    setActiveShot(updated);
  }

  async function onDragEnd(result: DropResult) {
    if (!result.destination) return;
    const reordered = Array.from(shots);
    const [moved] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, moved);
    setShots(reordered);
    await api.post(`/projects/${projectId}/shots/reorder`, {
      shot_ids_in_order: reordered.map((s) => s.id),
    });
  }

  function exportPdf() {
    setExporting(true);
    const token = localStorage.getItem("token");
    fetch(`${API_URL}/projects/${projectId}/export/pdf`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.blob())
      .then((blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${project?.name || "storyboard"}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
      })
      .finally(() => setExporting(false));
  }

  if (loading || fetching) return null;
  if (!project) return <p className="p-8">Project tidak ditemukan.</p>;

  const totalDuration = shots.reduce((sum, s) => sum + (s.duration_seconds || 0), 0);

  return (
    <div className="min-h-screen">
      <Navbar userName={user?.name} />
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
          <div>
            <h1 className="text-2xl font-bold">{project.name}</h1>
            <p className="text-sm text-neutral-500">
              {project.product_name || "Belum ada nama produk"} · {shots.length} shot ·{" "}
              {totalDuration}s total
            </p>
          </div>
          <div className="flex gap-2">
            <button className="btn-secondary" onClick={addShot}>
              + Tambah Shot
            </button>
            <button className="btn-primary" onClick={exportPdf} disabled={exporting}>
              {exporting ? "Menyiapkan PDF..." : "📄 Export PDF Siap Syuting"}
            </button>
          </div>
        </div>

        <DragDropContext onDragEnd={onDragEnd}>
          <Droppable droppableId="shots" direction="horizontal">
            {(provided) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4"
              >
                {shots.map((shot, index) => (
                  <Draggable key={shot.id} draggableId={shot.id} index={index}>
                    {(dragProvided) => (
                      <div ref={dragProvided.innerRef} {...dragProvided.draggableProps} {...dragProvided.dragHandleProps}>
                        <ShotCard
                          shot={shot}
                          index={index}
                          onClick={() => setActiveShot(shot)}
                          onDelete={() => deleteShot(shot.id)}
                        />
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>

        {shots.length === 0 && (
          <div className="card p-10 text-center text-neutral-500">
            Belum ada shot. Klik <b>+ Tambah Shot</b> untuk mulai.
          </div>
        )}
      </main>

      {activeShot && (
        <ShotEditorModal
          projectId={projectId}
          shot={activeShot}
          onClose={() => setActiveShot(null)}
          onSaved={updateShotInList}
        />
      )}
    </div>
  );
}
