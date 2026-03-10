"use client";

import { PropsWithChildren } from "react";
import { useRequireAuth } from "@/hooks/useRequireAuth";

export function AuthGuard({ children }: PropsWithChildren) {
  const { isHydrated } = useRequireAuth();

  if (!isHydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white text-zinc-900">
        <p className="text-sm">Loading...</p>
      </div>
    );
  }

  return <>{children}</>;
}
