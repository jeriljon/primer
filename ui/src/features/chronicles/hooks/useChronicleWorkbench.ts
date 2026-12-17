import { useCallback, useState } from "react";
import { summarizeCategoryEntries } from "../../../chronicle/summarizeChronicle.js";
import {
  DEFAULT_IMPORTANCE,
  type ChronicleSummary,
  type ImportanceRating,
  type JournalCategory,
  type JournalEntry,
} from "../../../domain/journalEntry.js";

export interface NewJournalEntryInput {
  readonly entryDate: string;
  readonly category: JournalCategory;
  readonly importance: ImportanceRating;
  readonly title: string;
  readonly content: string;
}

export function useChronicleWorkbench(
  initialEntries: readonly JournalEntry[] = []
) {
  const [entries, setEntries] = useState<readonly JournalEntry[]>(initialEntries);
  const [selectedCategory, setSelectedCategory] =
    useState<JournalCategory>("diary");

  const visibleEntries = entries.filter(
    (entry) => entry.category === selectedCategory
  );
  const summary: ChronicleSummary = summarizeCategoryEntries(
    selectedCategory,
    entries
  );

  const addEntry = useCallback(
    async (
      input: NewJournalEntryInput
    ): Promise<{ ok: true } | { ok: false; error: string }> => {
      const cleanTitle = input.title.trim();
      const cleanContent = input.content.trim();
      if (!cleanTitle || !cleanContent) {
        return { ok: false, error: "Title and journal content are required." };
      }

      const newEntry: JournalEntry = {
        id: crypto.randomUUID(),
        entry_date: input.entryDate || new Date().toISOString().slice(0, 10),
        category: input.category,
        title: cleanTitle,
        content: cleanContent,
        importance: input.importance || DEFAULT_IMPORTANCE,
        is_completed: false,
        created_at: new Date().toISOString(),
      };

      setEntries((prev) => [newEntry, ...prev]);
      setSelectedCategory(input.category);
      return { ok: true };
    },
    []
  );

  const toggleTodo = useCallback(async (entryId: string) => {
    setEntries((prev) =>
      prev.map((item) =>
        item.id === entryId
          ? { ...item, is_completed: !item.is_completed }
          : item
      )
    );
  }, []);

  return {
    entries,
    visibleEntries,
    selectedCategory,
    setSelectedCategory,
    summary,
    addEntry,
    toggleTodo,
  };
}
