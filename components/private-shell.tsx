"use client";

import { PropsWithChildren } from "react";
import { AuthGuard } from "@/components/auth-guard";
import { MobileNav } from "@/components/mobile-nav";

export function PrivateShell({ children }: PropsWithChildren) {
  return (
    <AuthGuard>
      <main className="mx-auto min-h-screen max-w-md bg-zinc-50 px-4 pb-24 pt-6">{children}</main>
      <MobileNav />
    </AuthGuard>
  );
}
