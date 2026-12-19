"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { z } from "zod";
import { defaultCategories, defaultChallenges } from "./data";
import type { Category, Challenge, Solution, SolutionFile } from "./types";

export type AppView = "dashboard" | "category" | "bookmarks" | "completed" | "settings";

interface AppState {
  categories: Category[];
  challenges: Challenge[];
  theme: "light" | "dark";
  hydrated: boolean;
  setHydrated: () => void;
  toggleCompleted: (id: string) => void;
  toggleBookmark: (id: string) => void;
  toggleReviewCheck: (id: string, checkId: string) => void;
  touchChallenge: (id: string) => void;
  saveUserFiles: (id: string, files: Challenge["starterFiles"]) => void;
  resetChallengeFiles: (id: string) => void;
  setTheme: (theme: "light" | "dark") => void;
  addChallenge: (challenge: Challenge) => void;
  duplicateChallenge: (id: string) => string | undefined;
  updateChallenge: (id: string, patch: Partial<Challenge>) => void;
  deleteChallenge: (id: string) => void;
  saveSolution: (challengeId: string, solution: Solution) => void;
  deleteSolution: (challengeId: string, solutionId: string) => void;
  setPreferredSolution: (challengeId: string, solutionId: string) => void;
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

type PersistedAppState = Pick<AppState, "categories" | "challenges" | "theme">;

const storedFileSchema = z.object({ path: z.string(), code: z.string() }).passthrough();
const storedSolutionSchema = z.object({
  id: z.string(),
  name: z.string(),
  explanation: z.string(),
  advantages: z.array(z.string()),
  disadvantages: z.array(z.string()),
  performance: z.string(),
  whenToUse: z.string(),
  preferred: z.boolean().optional(),
  files: z.array(storedFileSchema),
}).passthrough();
const storedChallengeSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  statement: z.string(),
  categoryId: z.string(),
  subcategoryId: z.string(),
  difficulty: z.enum(["Easy", "Medium", "Hard"]),
  estimatedMinutes: z.number(),
  tags: z.array(z.string()),
  requirements: z.array(z.string()),
  acceptanceCriteria: z.array(z.string()),
  starterFiles: z.array(storedFileSchema),
  solutions: z.array(storedSolutionSchema),
  completed: z.boolean(),
  bookmarked: z.boolean(),
  lastAttemptedAt: z.string().optional(),
  practiceDates: z.array(z.string()).optional(),
  userFiles: z.array(storedFileSchema).optional(),
}).passthrough();
const persistedStateSchema = z.object({
  categories: z.array(z.object({
    id: z.string(),
    name: z.string(),
    subcategories: z.array(z.object({ id: z.string(), name: z.string() }).passthrough()),
  }).passthrough()),
  challenges: z.array(storedChallengeSchema),
  theme: z.enum(["light", "dark"]),
}).passthrough();

function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function recordPracticeDate(challenge: Challenge) {
  const today = getLocalDateKey();
  if (challenge.practiceDates?.includes(today)) return challenge.practiceDates;
  return [...(challenge.practiceDates || []), today];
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

function filesMatch(first: SolutionFile[], second: SolutionFile[]) {
  return first.length === second.length && first.every(
    (file, index) => file.path === second[index]?.path && file.code === second[index]?.code,
  );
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
      toggleReviewCheck: (id, checkId) =>
        set((state) => ({
          challenges: state.challenges.map((challenge) => {
            if (challenge.id !== id) return challenge;
            const reviewChecks = challenge.reviewChecks || [];
            return {
              ...challenge,
              reviewChecks: reviewChecks.includes(checkId)
                ? reviewChecks.filter((item) => item !== checkId)
                : [...reviewChecks, checkId],
            };
          }),
        })),
      touchChallenge: (id) =>
        set((state) => ({
          challenges: state.challenges.map((challenge) =>
            challenge.id === id
              ? {
                  ...challenge,
                  lastAttemptedAt: new Date().toISOString(),
                  practiceDates: recordPracticeDate(challenge),
                }
              : challenge,
          ),
        })),
      saveUserFiles: (id, files) =>
        set((state) => ({
          challenges: state.challenges.map((challenge) =>
            challenge.id === id
              ? {
                  ...challenge,
                  userFiles: files,
                  lastAttemptedAt: new Date().toISOString(),
                  practiceDates: recordPracticeDate(challenge),
                }
              : challenge,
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
              practiceDates: [],
              userFiles: undefined,
              reviewChecks: [],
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
      saveSolution: (challengeId, solution) =>
        set((state) => ({
          challenges: state.challenges.map((challenge) => {
            if (challenge.id !== challengeId) return challenge;
            const exists = challenge.solutions.some((item) => item.id === solution.id);
            const solutions = exists
              ? challenge.solutions.map((item) => (item.id === solution.id ? solution : item))
              : [...challenge.solutions, solution];
            return {
              ...challenge,
              solutions: solution.preferred
                ? solutions.map((item) => ({ ...item, preferred: item.id === solution.id }))
                : solutions,
            };
          }),
        })),
      deleteSolution: (challengeId, solutionId) =>
        set((state) => ({
          challenges: state.challenges.map((challenge) =>
            challenge.id === challengeId
              ? { ...challenge, solutions: challenge.solutions.filter((solution) => solution.id !== solutionId) }
              : challenge,
          ),
        })),
      setPreferredSolution: (challengeId, solutionId) =>
        set((state) => ({
          challenges: state.challenges.map((challenge) =>
            challenge.id === challengeId
              ? {
                  ...challenge,
                  solutions: challenge.solutions.map((solution) => ({
                    ...solution,
                    preferred: solution.id === solutionId,
                  })),
                }
              : challenge,
          ),
        })),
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
      version: 1,
      migrate: (persistedState, version) => {
        if (version !== 0) throw new Error(`Unsupported saved data version: ${version}.`);
        const persisted: PersistedAppState = persistedStateSchema.parse(persistedState);
        const challenges = persisted.challenges.map((challenge) => {
          const sample = defaultChallenges.find((item) => item.id === challenge.id);
          if (!sample || !filesMatch(challenge.starterFiles, sample.starterFiles)) return challenge;
          return {
            ...challenge,
            solutions: challenge.solutions.map((solution) => {
              const sampleSolution = sample.solutions.find((item) => item.id === solution.id);
              if (!sampleSolution || !filesMatch(solution.files, sample.starterFiles)) return solution;
              return { ...solution, files: sampleSolution.files };
            }),
          };
        });
        return {
          ...persisted,
          challenges,
        };
      },
      partialize: (state) => ({
        categories: state.categories,
        challenges: state.challenges,
        theme: state.theme,
      }),
      onRehydrateStorage: () => (state) => state?.setHydrated(),
    },
  ),
);
