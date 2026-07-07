# 🎬 Storyboard Affiliate Studio

Aplikasi master storyboard untuk konten affiliate (TikTok & Shopee Video) — mirip alur kerja di video
referensi kamu: susun urutan shot ala storyboard, lengkapi deskripsi visual + voiceover + prompt gambar
per shot, lalu generate preview gambar langsung di app pakai **Gemini 2.5 Flash Image ("Nano Banana")**,
atau copy prompt-nya untuk di-generate manual/kualitas tinggi di **Google Flow**. Terakhir, export semua
storyboard jadi **PDF siap syuting**.

Stack:
- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **Backend**: Node.js (Express.js) + Sequelize + JWT Auth
- **Database**: SQLite (default, langsung jalan) — tinggal ganti `DATABASE_URL` ke Postgres kalau mau production
- **Image AI**: Google AI Studio API — model `gemini-2.5-flash-image` (Nano Banana)

## Kenapa bukan panggil Google Flow langsung?
Google Flow (di labs.google) adalah tools produksi video berbasis Veo yang dipakai lewat web UI dan
belum menyediakan public API untuk otomasi penuh. Jadi alurnya:
1. Susun storyboard & prompt di app ini (bisa lihat preview cepat pakai Nano Banana via API).
2. Kalau sudah oke, tinggal **copy prompt** tiap shot (tombol "📋 Copy prompt") dan paste ke Google Flow
   kamu (akun Pro) untuk hasil akhir video/gambar kualitas tinggi.

---

## 1. Setup Backend (Node.js)

```bash
cd backend
npm install

cp .env.example .env
# lalu edit .env:
# - GOOGLE_API_KEY  -> ambil di https://aistudio.google.com/apikey
# - SECRET_KEY      -> ganti string random panjang

npm run dev
```

Backend jalan di `http://localhost:8000`. Health check di `http://localhost:8000/health`.

## 2. Setup Frontend (Next.js)

```bash
cd frontend
npm install

cp .env.local.example .env.local
# pastikan NEXT_PUBLIC_API_URL mengarah ke backend (default sudah benar)

npm run dev
```

Buka `http://localhost:3000`, daftar akun baru, lalu mulai bikin project storyboard.

---

## Alur Pakai Aplikasi

1. **Daftar/Login** — tiap user punya project sendiri, tersimpan permanen di database.
2. **Buat Project Baru** — isi nama produk, link Shopee/TikTok Shop, platform, dan gaya visual.
   Aktifkan "Isi otomatis 8 shot template affiliate" supaya langsung dapat struktur:
   **Hook → Masalah → Kenalkan Produk → Demo/Unboxing → Benefit → Testimoni → Promo/Harga → CTA.**
3. **Edit tiap shot** — klik kartu shot untuk isi deskripsi visual, sudut kamera, voiceover, teks di layar.
4. **Susun prompt otomatis** — tombol "✨ Susun otomatis" merangkai deskripsi shot jadi prompt gambar siap pakai.
5. **Generate preview** — tombol "🍌 Generate Preview (Nano Banana)" bikin gambar cepat langsung di app
   (butuh `GOOGLE_API_KEY`).
6. **Drag & drop** kartu shot untuk atur ulang urutan storyboard.
7. **Export PDF** — tombol "📄 Export PDF Siap Syuting" menghasilkan dokumen berisi semua shot + gambar +
   script + prompt, siap dibawa syuting atau dibagikan ke tim/talent.
8. Untuk hasil gambar/video final kualitas tinggi, buka **Google Flow**, paste prompt dari tiap shot,
   generate dengan Nano Banana/Veo di sana.

---

## Struktur Folder

```
storyboard-app/
├── backend/
│   ├── src/
│   │   ├── app.js               # entrypoint Express
│   │   ├── config.js            # environment config
│   │   ├── database.js          # Sequelize instance
│   │   ├── data/
│   │   │   └── templateData.js  # template 8 shot affiliate default
│   │   ├── middleware/
│   │   │   ├── auth.js          # JWT authentication
│   │   │   └── errorHandler.js  # global error handler
│   │   ├── models/
│   │   │   ├── index.js         # model associations
│   │   │   ├── User.js          # User model
│   │   │   ├── Project.js       # Project model
│   │   │   └── Shot.js          # Shot model
│   │   ├── routes/
│   │   │   ├── auth.js          # /auth endpoints
│   │   │   ├── projects.js      # /projects CRUD
│   │   │   ├── shots.js         # /projects/:id/shots CRUD + reorder
│   │   │   ├── generate.js      # generate prompt & image
│   │   │   ├── uploads.js       # upload reference image
│   │   │   └── export.js        # export PDF
│   │   └── services/
│   │       ├── geminiService.js  # generate gambar Nano Banana
│   │       └── pdfService.js     # export storyboard ke PDF
│   └── package.json
└── frontend/
    ├── app/
    │   ├── login/ register/ dashboard/ project/[id]/
    ├── components/
    │   ├── ShotCard.tsx
    │   ├── ShotEditorModal.tsx
    │   ├── ProjectCard.tsx
    │   └── Navbar.tsx
    └── lib/
        ├── api.ts
        ├── types.ts
        └── auth.ts
```

## Pengembangan Lanjutan (opsional)
- Ganti `DATABASE_URL` di `backend/.env` ke Postgres untuk production (`postgresql://user:pass@host/db`).
- Simpan JWT di httpOnly cookie (saat ini di localStorage — cukup untuk MVP/local, tapi upgrade untuk production).
- Tambah integrasi export ke Canva via Canva Connect API kalau mau workflow desain lanjutan.
- Tambah rate-limit / kuota generate gambar per user kalau dipakai banyak orang (biaya API Gemini).
