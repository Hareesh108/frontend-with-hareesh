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
  duplicateChallenge: (id: string) => string | undefined;
  updateChallenge: (id: string, patch: Partial<Challenge>) => void;
  deleteChallenge: (id: string) => void;
  addCategory: (name: string) => void;
  renameCategory: (id: string, name: string) => void;
  deleteCategory: (id: string) => void;
  moveCategory: (id: string, direction: -1 | 1) => void;
  addSubcategory: (categoryId: string, name: string) => void;
  renameSubcategory: (categoryId: string, id: string, name: string) => void;
  deleteSubcategory: (categoryId: string, id: string) => void;
  moveSubcategory: (categoryId: string, id: string, direction: -1 | 1) => void;
  restoreDefaults: () => void;
  importData: (data: { categories: Category[]; challenges: Challenge[] }) => void;
}

function createUniqueId(name: string, existingIds: string[]) {
  const base = name.trim().toLowerCase().replace(/\W+/g, "-").replace(/^-|-$/g, "") || "category";
  let id = base;
  let suffix = 2;
  while (existingIds.includes(id)) {
    id = `${base}-${suffix}`;
    suffix += 1;
  }
  return id;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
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
      duplicateChallenge: (id) => {
        const source = get().challenges.find((challenge) => challenge.id === id);
        if (!source) return undefined;
        const duplicateId = `${source.id}-copy-${Date.now().toString(36)}`;
        set((state) => ({
          challenges: [
            {
              ...source,
              id: duplicateId,
              title: `${source.title} (copy)`,
              completed: false,
              bookmarked: false,
              lastAttemptedAt: undefined,
              userFiles: undefined,
              starterFiles: source.starterFiles.map((file) => ({ ...file })),
              solutions: source.solutions.map((solution) => ({
                ...solution,
                files: solution.files.map((file) => ({ ...file })),
              })),
            },
            ...state.challenges,
          ],
        }));
        return duplicateId;
      },
      updateChallenge: (id, patch) =>
        set((state) => ({
          challenges: state.challenges.map((challenge) =>
            challenge.id === id ? { ...challenge, ...patch } : challenge,
          ),
        })),
      deleteChallenge: (id) =>
        set((state) => ({ challenges: state.challenges.filter((challenge) => challenge.id !== id) })),
      addCategory: (name) =>
        set((state) => {
          const trimmedName = name.trim();
          if (!trimmedName) return state;
          return {
            categories: [
              ...state.categories,
              { id: createUniqueId(trimmedName, state.categories.map((category) => category.id)), name: trimmedName, subcategories: [] },
            ],
          };
        }),
      renameCategory: (id, name) =>
        set((state) => ({
          categories: state.categories.map((category) =>
            category.id === id && name.trim() ? { ...category, name: name.trim() } : category,
          ),
        })),
      deleteCategory: (id) =>
        set((state) => ({
          categories: state.categories.filter((category) => category.id !== id),
          challenges: state.challenges.filter((challenge) => challenge.categoryId !== id),
        })),
      moveCategory: (id, direction) =>
        set((state) => {
          const index = state.categories.findIndex((category) => category.id === id);
          const target = index + direction;
          if (index < 0 || target < 0 || target >= state.categories.length) return state;
          const categories = [...state.categories];
          [categories[index], categories[target]] = [categories[target], categories[index]];
          return { categories };
        }),
      addSubcategory: (categoryId, name) =>
        set((state) => ({
          categories: state.categories.map((category) =>
            category.id === categoryId && name.trim()
              ? {
                  ...category,
                  subcategories: [
                    ...category.subcategories,
                    {
                      id: createUniqueId(name, category.subcategories.map((subcategory) => subcategory.id)),
                      name: name.trim(),
                    },
                  ],
                }
              : category,
          ),
        })),
      renameSubcategory: (categoryId, id, name) =>
        set((state) => ({
          categories: state.categories.map((category) =>
            category.id === categoryId
              ? {
                  ...category,
                  subcategories: category.subcategories.map((subcategory) =>
                    subcategory.id === id && name.trim() ? { ...subcategory, name: name.trim() } : subcategory,
                  ),
                }
              : category,
          ),
        })),
      deleteSubcategory: (categoryId, id) =>
        set((state) => ({
          categories: state.categories.map((category) =>
            category.id === categoryId
              ? { ...category, subcategories: category.subcategories.filter((subcategory) => subcategory.id !== id) }
              : category,
          ),
          challenges: state.challenges.filter(
            (challenge) => challenge.categoryId !== categoryId || challenge.subcategoryId !== id,
          ),
        })),
      moveSubcategory: (categoryId, id, direction) =>
        set((state) => ({
          categories: state.categories.map((category) => {
            if (category.id !== categoryId) return category;
            const index = category.subcategories.findIndex((subcategory) => subcategory.id === id);
            const target = index + direction;
            if (index < 0 || target < 0 || target >= category.subcategories.length) return category;
            const subcategories = [...category.subcategories];
            [subcategories[index], subcategories[target]] = [subcategories[target], subcategories[index]];
            return { ...category, subcategories };
          }),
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
