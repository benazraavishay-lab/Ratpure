"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSessionStore } from "@/store/sessionStore";

const PUBLIC_ROUTES = ["/login", "/signup"];

export function useRequireAuth() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isHydrated } = useSessionStore();

  useEffect(() => {
    if (!isHydrated) return;

    const isPublicRoute = PUBLIC_ROUTES.includes(pathname);

    if (!user && !isPublicRoute) {
      router.replace("/login");
      return;
    }

    if (user && isPublicRoute) {
      router.replace("/feed");
    }
  }, [isHydrated, pathname, router, user]);

  return { user, isHydrated };
}
