export const DEFAULT_IMPORTANCE = 3 as const;

export type JournalCategory =
  | "diary"
  | "todo"
  | "learning"
  | "scripture"
  | "people"
  | "observation";

export const JOURNAL_CATEGORIES: readonly JournalCategory[] = [
  "diary",
  "todo",
  "learning",
  "scripture",
  "people",
  "observation",
];

export type ImportanceRating = 1 | 2 | 3 | 4 | 5;

export interface JournalEntry {
  readonly id: string;
  readonly entry_date: string;
  readonly category: JournalCategory;
  readonly title: string;
  readonly content: string;
  readonly importance: ImportanceRating;
  readonly is_completed: boolean;
  readonly created_at: string;
}

export interface ChronicleSummary {
  readonly category: JournalCategory;
  readonly title: string;
  readonly total_entries: number;
  readonly open_todos: number;
  readonly average_importance: number;
  readonly highlights: readonly string[];
  readonly synthesized_notes: string;
}
