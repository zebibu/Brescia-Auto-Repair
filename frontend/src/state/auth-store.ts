import { create } from "zustand";

import { AuthIdentity, Profile } from "@/src/types/database";

interface AuthState {
  user: AuthIdentity | null;
  profile: Profile | null;
  isBootstrapped: boolean;
  setAuth: (payload: { user: AuthIdentity; profile: Profile }) => void;
  clearAuth: () => void;
  markBootstrapped: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  profile: null,
  isBootstrapped: false,
  setAuth: ({ user, profile }) => set({ user, profile, isBootstrapped: true }),
  clearAuth: () => set({ user: null, profile: null, isBootstrapped: true }),
  markBootstrapped: () => set({ isBootstrapped: true }),
}));
