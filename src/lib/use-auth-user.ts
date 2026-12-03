"use client";

import { useEffect, useState } from "react";

type AuthUser = {
  email: string;
  name: string | null;
  phone: string | null;
  city: string | null;
};

export function useAuthUser() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        setUser(
          data.email
            ? {
                email: data.email,
                name: data.name ?? null,
                phone: data.phone ?? null,
                city: data.city ?? null,
              }
            : null,
        );
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { user, loading };
}
