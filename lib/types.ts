export type Difficulty = "Easy" | "Medium" | "Hard";

export interface Subcategory {
  id: string;
  name: string;
}

export interface Category {
  id: string;
  name: string;
  subcategories: Subcategory[];
}

export interface SolutionFile {
  path: string;
  code: string;
}

export interface Solution {
  id: string;
  name: string;
  explanation: string;
  advantages: string[];
  disadvantages: string[];
  performance: string;
  whenToUse: string;
  preferred?: boolean;
  files: SolutionFile[];
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  statement: string;
  categoryId: string;
  subcategoryId: string;
  difficulty: Difficulty;
  estimatedMinutes: number;
  tags: string[];
  requirements: string[];
  acceptanceCriteria: string[];
  starterFiles: SolutionFile[];
  solutions: Solution[];
  completed: boolean;
  bookmarked: boolean;
  lastAttemptedAt?: string;
  practiceDates?: string[];
  userFiles?: SolutionFile[];
  reviewChecks?: string[];
}
