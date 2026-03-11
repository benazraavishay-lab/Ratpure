"use client";

import { create } from "zustand";
import { SessionUser } from "@/types";

interface SessionState {
  user: SessionUser | null;
  accessToken: string | null;
  isHydrated: boolean;
  setSession: (payload: { user: SessionUser; accessToken: string }) => void;
  clearSession: () => void;
  setHydrated: (value: boolean) => void;
}

export const useSessionStore = create<SessionState>((set) => ({
  user: null,
  accessToken: null,
  isHydrated: false,
  setSession: ({ user, accessToken }) => set({ user, accessToken }),
  clearSession: () => set({ user: null, accessToken: null }),
  setHydrated: (value) => set({ isHydrated: value }),
}));
