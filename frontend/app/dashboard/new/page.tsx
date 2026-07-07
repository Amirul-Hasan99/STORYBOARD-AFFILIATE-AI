"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useRequireAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { Project, Platform } from "@/lib/types";
import Navbar from "@/components/Navbar";

export default function NewProjectPage() {
  const { user, loading } = useRequireAuth();
  const router = useRouter();

  const [name, setName] = useState("");
  const [platform, setPlatform] = useState<Platform>("tiktok_shopee");
  const [productName, setProductName] = useState("");
  const [productLink, setProductLink] = useState("");
  const [description, setDescription] = useState("");
  const [styleReference, setStyleReference] = useState(
    "clean minimalist, warm natural lighting, UGC realistic style"
  );
  const [useTemplate, setUseTemplate] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (loading) return null;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const project = await api.post<Project>("/projects", {
        name,
        platform,
        product_name: productName,
        product_link: productLink,
        description,
        style_reference: styleReference,
        use_template: useTemplate,
      });
      router.push(`/project/${project.id}`);
    } catch (err: any) {
      setError(err.message || "Gagal membuat project");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar userName={user?.name} />
      <main className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Project Storyboard Baru</h1>
        <form onSubmit={onSubmit} className="card p-6 space-y-4">
          <div>
            <label className="label">Nama Project</label>
            <input
              className="input"
              required
              placeholder="Contoh: Review Serum Wajah - Konten Affiliate"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div>
            <label className="label">Platform</label>
            <select
              className="input"
              value={platform}
              onChange={(e) => setPlatform(e.target.value as Platform)}
            >
              <option value="tiktok_shopee">TikTok + Shopee Video</option>
              <option value="tiktok">TikTok</option>
              <option value="shopee">Shopee Video</option>
              <option value="instagram">Instagram Reels</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Nama Produk</label>
              <input
                className="input"
                placeholder="Serum Wajah XYZ"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
              />
            </div>
            <div>
              <label className="label">Link Produk (Shopee/TikTok Shop)</label>
              <input
                className="input"
                placeholder="https://..."
                value={productLink}
                onChange={(e) => setProductLink(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="label">Deskripsi / Brief Konten</label>
            <textarea
              className="input"
              rows={3}
              placeholder="Poin penting yang mau disampaikan, target audiens, dll"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div>
            <label className="label">
              Gaya Visual (dipakai buat susun prompt gambar)
            </label>
            <input
              className="input"
              value={styleReference}
              onChange={(e) => setStyleReference(e.target.value)}
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-neutral-600">
            <input
              type="checkbox"
              checked={useTemplate}
              onChange={(e) => setUseTemplate(e.target.checked)}
            />
            Isi otomatis dengan 8 shot template affiliate (Hook → CTA)
          </label>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button className="btn-primary w-full" disabled={submitting}>
            {submitting ? "Membuat..." : "Buat Project"}
          </button>
        </form>
      </main>
    </div>
  );
}
