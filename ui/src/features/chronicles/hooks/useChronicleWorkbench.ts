import { useCallback, useEffect, useState } from "react";
import {
  createJournalEntry,
  fetchChronicleSummary,
  fetchEntries,
  toggleEntryCompleted,
} from "../../../api/chronicleApi.js";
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
    useState<JournalCategory>("scripture");
  const [backendSummary, setBackendSummary] = useState<ChronicleSummary | null>(
    null
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const refreshAll = useCallback(async (category: JournalCategory) => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [allEntries, summaryData] = await Promise.all([
        fetchEntries(),
        fetchChronicleSummary(category),
      ]);
      setEntries(allEntries);
      setBackendSummary(summaryData);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : "Unable to connect to FastAPI backend."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshAll(selectedCategory);
  }, [refreshAll, selectedCategory]);

  const visibleEntries = entries.filter(
    (entry) => entry.category === selectedCategory
  );

  const summary: ChronicleSummary =
    backendSummary ?? summarizeCategoryEntries(selectedCategory, entries);

  const addEntry = useCallback(
    async (
      input: NewJournalEntryInput
    ): Promise<{ ok: true } | { ok: false; error: string }> => {
      const cleanTitle = input.title.trim();
      const cleanContent = input.content.trim();
      if (!cleanTitle || !cleanContent) {
        return { ok: false, error: "Title and journal content are required." };
      }

      try {
        const created = await createJournalEntry({
          entry_date: input.entryDate || new Date().toISOString().slice(0, 10),
          category: input.category,
          title: cleanTitle,
          content: cleanContent,
          importance: input.importance || DEFAULT_IMPORTANCE,
          is_completed: false,
        });

        setSelectedCategory(input.category);
        setEntries((prev) => [created, ...prev.filter((e) => e.id !== created.id)]);
        const updatedSummary = await fetchChronicleSummary(input.category);
        setBackendSummary(updatedSummary);
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error:
            err instanceof Error ? err.message : "Failed to save journal entry.",
        };
      }
    },
    []
  );

  const toggleTodo = useCallback(
    async (entryId: string) => {
      try {
        const updated = await toggleEntryCompleted(entryId);
        setEntries((prev) =>
          prev.map((item) => (item.id === entryId ? updated : item))
        );
        const updatedSummary = await fetchChronicleSummary(selectedCategory);
        setBackendSummary(updatedSummary);
      } catch (err) {
        setLoadError(
          err instanceof Error ? err.message : "Failed to toggle to-do item."
        );
      }
    },
    [selectedCategory]
  );

  return {
    entries,
    visibleEntries,
    selectedCategory,
    setSelectedCategory,
    summary,
    isLoading,
    loadError,
    addEntry,
    toggleTodo,
  };
}
