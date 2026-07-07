"use client";

import { useEffect, useState } from "react";
import { Shot } from "@/lib/types";
import { api, fileUrl } from "@/lib/api";

const SEGMENTS = [
  "Hook",
  "Masalah",
  "Kenalkan Produk",
  "Demo/Unboxing",
  "Benefit",
  "Testimoni/Bukti",
  "Promo/Harga",
  "CTA",
];

export default function ShotEditorModal({
  projectId,
  shot,
  onClose,
  onSaved,
}: {
  projectId: string;
  shot: Shot;
  onClose: () => void;
  onSaved: (updated: Shot) => void;
}) {
  const [form, setForm] = useState(shot);
  const [saving, setSaving] = useState(false);
  const [generatingPrompt, setGeneratingPrompt] = useState(false);
  const [generatingImage, setGeneratingImage] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => setForm(shot), [shot]);

  function set<K extends keyof Shot>(key: K, value: Shot[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function saveField() {
    setSaving(true);
    setError(null);
    try {
      const updated = await api.patch<Shot>(
        `/projects/${projectId}/shots/${shot.id}`,
        {
          segment: form.segment,
          title: form.title,
          visual_description: form.visual_description,
          camera_angle: form.camera_angle,
          duration_seconds: form.duration_seconds,
          voiceover_script: form.voiceover_script,
          on_screen_text: form.on_screen_text,
          image_prompt: form.image_prompt,
          notes: form.notes,
        }
      );
      onSaved(updated);
    } catch (err: any) {
      setError(err.message || "Gagal menyimpan");
    } finally {
      setSaving(false);
    }
  }

  async function handleGeneratePrompt() {
    setGeneratingPrompt(true);
    setError(null);
    try {
      const updated = await api.post<Shot>(
        `/projects/${projectId}/shots/${shot.id}/generate-prompt`,
        {}
      );
      setForm(updated);
      onSaved(updated);
    } catch (err: any) {
      setError(err.message || "Gagal generate prompt");
    } finally {
      setGeneratingPrompt(false);
    }
  }

  async function handleGenerateImage() {
    setGeneratingImage(true);
    setError(null);
    try {
      const updated = await api.post<Shot>(
        `/projects/${projectId}/shots/${shot.id}/generate-image`,
        { prompt_override: form.image_prompt }
      );
      setForm(updated);
      onSaved(updated);
    } catch (err: any) {
      setError(err.message || "Gagal generate gambar. Pastikan GOOGLE_API_KEY sudah diset di backend.");
    } finally {
      setGeneratingImage(false);
    }
  }

  async function handleUploadReference(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    try {
      const updated = await api.post<Shot>(
        `/projects/${projectId}/shots/${shot.id}/reference-image`,
        fd
      );
      setForm(updated);
      onSaved(updated);
    } catch (err: any) {
      setError(err.message || "Gagal upload gambar referensi");
    }
  }

  function copyPrompt() {
    if (form.image_prompt) {
      navigator.clipboard.writeText(form.image_prompt);
    }
  }

  const previewUrl = fileUrl(form.generated_image_path || form.reference_image_path);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b sticky top-0 bg-white">
          <h2 className="font-bold">Edit Shot</h2>
          <button onClick={onClose} className="text-neutral-400 hover:text-neutral-700">
            ✕
          </button>
        </div>

        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Kiri: preview gambar */}
          <div>
            <div className="aspect-[9/16] bg-neutral-100 rounded-lg overflow-hidden flex items-center justify-center">
              {previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={previewUrl} alt="preview" className="w-full h-full object-cover" />
              ) : (
                <span className="text-neutral-300 text-xs">Belum ada gambar</span>
              )}
            </div>
            <div className="mt-2 flex flex-col gap-2">
              <label className="btn-secondary cursor-pointer text-center text-xs">
                Upload gambar referensi
                <input type="file" accept="image/*" className="hidden" onChange={handleUploadReference} />
              </label>
              <button
                onClick={handleGenerateImage}
                disabled={generatingImage || !form.image_prompt}
                className="btn-primary text-xs"
              >
                {generatingImage ? "Generating..." : "🍌 Generate Preview (Nano Banana)"}
              </button>
              <p className="text-[11px] text-neutral-400 text-center">
                Untuk hasil final, copy prompt di bawah lalu paste ke Google Flow.
              </p>
            </div>
          </div>

          {/* Kanan: form */}
          <div className="space-y-3">
            <div>
              <label className="label">Segmen</label>
              <select className="input" value={form.segment} onChange={(e) => set("segment", e.target.value)}>
                {SEGMENTS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Judul Shot</label>
              <input className="input" value={form.title} onChange={(e) => set("title", e.target.value)} />
            </div>
            <div>
              <label className="label">Deskripsi Visual</label>
              <textarea
                className="input"
                rows={2}
                value={form.visual_description || ""}
                onChange={(e) => set("visual_description", e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="label">Sudut Kamera</label>
                <input
                  className="input"
                  value={form.camera_angle || ""}
                  onChange={(e) => set("camera_angle", e.target.value)}
                />
              </div>
              <div>
                <label className="label">Durasi (detik)</label>
                <input
                  type="number"
                  min={1}
                  className="input"
                  value={form.duration_seconds}
                  onChange={(e) => set("duration_seconds", Number(e.target.value))}
                />
              </div>
            </div>
            <div>
              <label className="label">Voiceover / Script</label>
              <textarea
                className="input"
                rows={2}
                value={form.voiceover_script || ""}
                onChange={(e) => set("voiceover_script", e.target.value)}
              />
            </div>
            <div>
              <label className="label">Teks di Layar</label>
              <input
                className="input"
                value={form.on_screen_text || ""}
                onChange={(e) => set("on_screen_text", e.target.value)}
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="label mb-0">Prompt Gambar (untuk Google Flow / Nano Banana)</label>
                <button
                  type="button"
                  onClick={handleGeneratePrompt}
                  disabled={generatingPrompt}
                  className="text-xs text-brand-600 font-medium"
                >
                  {generatingPrompt ? "Menyusun..." : "✨ Susun otomatis"}
                </button>
              </div>
              <textarea
                className="input"
                rows={3}
                value={form.image_prompt || ""}
                onChange={(e) => set("image_prompt", e.target.value)}
              />
              <button type="button" onClick={copyPrompt} className="text-xs text-neutral-500 mt-1">
                📋 Copy prompt
              </button>
            </div>

            <div>
              <label className="label">Catatan</label>
              <textarea
                className="input"
                rows={2}
                value={form.notes || ""}
                onChange={(e) => set("notes", e.target.value)}
              />
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="flex justify-end gap-2 pt-2">
              <button className="btn-secondary" onClick={onClose}>
                Tutup
              </button>
              <button className="btn-primary" onClick={saveField} disabled={saving}>
                {saving ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
