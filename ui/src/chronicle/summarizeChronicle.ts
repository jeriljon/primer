import type { ChronicleSummary, JournalCategory, JournalEntry } from "../domain/journalEntry.js";

export function summarizeCategoryEntries(
  category: JournalCategory,
  entries: readonly JournalEntry[]
): ChronicleSummary {
  const matching = entries.filter((entry) => entry.category === category);
  const total = matching.length;
  const openTodos = matching.filter(
    (entry) => entry.category === "todo" && !entry.is_completed
  ).length;

  const avgImportance =
    total === 0
      ? 0
      : Number(
          (
            matching.reduce((sum, entry) => sum + entry.importance, 0) / total
          ).toFixed(1)
        );

  const highlights = matching
    .slice(0, 5)
    .map((entry) => `${entry.entry_date} — ${entry.title}: ${entry.content}`);

  const synthesizedNotes =
    total === 0
      ? `No '${category}' entries recorded yet.`
      : `${total} '${category}' entry/entries recorded (avg significance ${avgImportance}/5${
          category === "todo" ? `, ${openTodos} open to-do(s)` : ""
        }).`;

  return {
    category,
    title: `${category.charAt(0).toUpperCase() + category.slice(1)} Chronicle`,
    total_entries: total,
    open_todos: openTodos,
    average_importance: avgImportance,
    highlights,
    synthesized_notes: synthesizedNotes,
  };
}
