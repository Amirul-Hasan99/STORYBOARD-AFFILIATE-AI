"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { clearToken } from "@/lib/api";

export default function Navbar({ userName }: { userName?: string }) {
  const router = useRouter();

  function logout() {
    clearToken();
    router.push("/login");
  }

  return (
    <nav className="border-b border-neutral-200 bg-white">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/dashboard" className="font-bold text-brand-600">
          🎬 Storyboard Affiliate Studio
        </Link>
        <div className="flex items-center gap-3 text-sm">
          {userName && <span className="text-neutral-500">Hai, {userName}</span>}
          <button onClick={logout} className="btn-secondary">
            Keluar
          </button>
        </div>
      </div>
    </nav>
  );
}
