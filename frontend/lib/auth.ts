"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { User } from "./types";

export function useRequireAuth(): { user: User | null; loading: boolean } {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const rawUser = localStorage.getItem("user");
    if (!token || !rawUser) {
      router.replace("/login");
      return;
    }
    setUser(JSON.parse(rawUser));
    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { user, loading };
}
