import { create } from 'zustand'

export const useUiStore = create((set) => ({
  dialog: null,
  ask: (dialog) => set({ dialog }),
  close: () => set({ dialog: null }),
}))