"use client";

import { create } from "zustand";

interface UiState {
  isSubmitting: boolean;
  setSubmitting: (value: boolean) => void;
}

export const useUiStore = create<UiState>((set) => ({
  isSubmitting: false,
  setSubmitting: (value) => set({ isSubmitting: value }),
}));
