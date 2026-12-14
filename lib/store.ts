"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { defaultCategories, defaultChallenges } from "./data";
import type { Category, Challenge } from "./types";

export type AppView = "dashboard" | "category" | "bookmarks" | "completed" | "settings";

interface AppState {
  categories: Category[];
  challenges: Challenge[];
  theme: "light" | "dark";
  hydrated: boolean;
  setHydrated: () => void;
  toggleCompleted: (id: string) => void;
  toggleBookmark: (id: string) => void;
  touchChallenge: (id: string) => void;
  saveUserFiles: (id: string, files: Challenge["starterFiles"]) => void;
  resetChallengeFiles: (id: string) => void;
  setTheme: (theme: "light" | "dark") => void;
  addChallenge: (challenge: Challenge) => void;
  updateChallenge: (id: string, patch: Partial<Challenge>) => void;
  deleteChallenge: (id: string) => void;
  addCategory: (name: string) => void;
  addSubcategory: (categoryId: string, name: string) => void;
  restoreDefaults: () => void;
  importData: (data: { categories: Category[]; challenges: Challenge[] }) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      categories: defaultCategories,
      challenges: defaultChallenges,
      theme: "dark",
      hydrated: false,
      setHydrated: () => set({ hydrated: true }),
      toggleCompleted: (id) =>
        set((state) => ({
          challenges: state.challenges.map((challenge) =>
            challenge.id === id ? { ...challenge, completed: !challenge.completed } : challenge,
          ),
        })),
      toggleBookmark: (id) =>
        set((state) => ({
          challenges: state.challenges.map((challenge) =>
            challenge.id === id ? { ...challenge, bookmarked: !challenge.bookmarked } : challenge,
          ),
        })),
      touchChallenge: (id) =>
        set((state) => ({
          challenges: state.challenges.map((challenge) =>
            challenge.id === id ? { ...challenge, lastAttemptedAt: new Date().toISOString() } : challenge,
          ),
        })),
      saveUserFiles: (id, files) =>
        set((state) => ({
          challenges: state.challenges.map((challenge) =>
            challenge.id === id ? { ...challenge, userFiles: files, lastAttemptedAt: new Date().toISOString() } : challenge,
          ),
        })),
      resetChallengeFiles: (id) =>
        set((state) => ({
          challenges: state.challenges.map((challenge) =>
            challenge.id === id ? { ...challenge, userFiles: challenge.starterFiles } : challenge,
          ),
        })),
      setTheme: (theme) => set({ theme }),
      addChallenge: (challenge) => set((state) => ({ challenges: [challenge, ...state.challenges] })),
      updateChallenge: (id, patch) =>
        set((state) => ({
          challenges: state.challenges.map((challenge) =>
            challenge.id === id ? { ...challenge, ...patch } : challenge,
          ),
        })),
      deleteChallenge: (id) =>
        set((state) => ({ challenges: state.challenges.filter((challenge) => challenge.id !== id) })),
      addCategory: (name) =>
        set((state) => ({
          categories: [...state.categories, { id: name.toLowerCase().replace(/\W+/g, "-"), name, subcategories: [] }],
        })),
      addSubcategory: (categoryId, name) =>
        set((state) => ({
          categories: state.categories.map((category) =>
            category.id === categoryId
              ? {
                  ...category,
                  subcategories: [
                    ...category.subcategories,
                    { id: name.toLowerCase().replace(/\W+/g, "-"), name },
                  ],
                }
              : category,
          ),
        })),
      restoreDefaults: () =>
        set({ categories: defaultCategories, challenges: defaultChallenges }),
      importData: (data) => set({ categories: data.categories, challenges: data.challenges }),
    }),
    {
      name: "learn-frontend-hareesh-v1",
      partialize: (state) => ({
        categories: state.categories,
        challenges: state.challenges,
        theme: state.theme,
      }),
      onRehydrateStorage: () => (state) => state?.setHydrated(),
    },
  ),
);
