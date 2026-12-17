import { describe, expect, it } from "vitest";
import type { JournalEntry } from "../domain/journalEntry.js";
import { summarizeCategoryEntries } from "./summarizeChronicle.js";

const SAMPLE_ENTRIES: readonly JournalEntry[] = [
  {
    id: "1",
    entry_date: "2026-12-17",
    category: "todo",
    title: "Evening walk",
    content: "Walk around the neighborhood without phone distractions.",
    importance: 4,
    is_completed: false,
    created_at: "2026-12-17T08:00:00Z",
  },
  {
    id: "2",
    entry_date: "2026-12-17",
    category: "todo",
    title: "Commit backend milestones",
    content: "Keep git history clean and well-scoped.",
    importance: 5,
    is_completed: true,
    created_at: "2026-12-17T09:00:00Z",
  },
  {
    id: "3",
    entry_date: "2026-12-17",
    category: "scripture",
    title: "Psalm 90:12",
    content: "Teach us to number our days aright.",
    importance: 5,
    is_completed: false,
    created_at: "2026-12-17T07:00:00Z",
  },
];

describe("summarizeCategoryEntries", () => {
  it("computes counts, open todos, and average importance for a category", () => {
    const summary = summarizeCategoryEntries("todo", SAMPLE_ENTRIES);

    expect(summary.total_entries).toBe(2);
    expect(summary.open_todos).toBe(1);
    expect(summary.average_importance).toBe(4.5);
    expect(summary.highlights).toHaveLength(2);
  });

  it("handles empty categories cleanly", () => {
    const summary = summarizeCategoryEntries("people", SAMPLE_ENTRIES);

    expect(summary.total_entries).toBe(0);
    expect(summary.open_todos).toBe(0);
    expect(summary.average_importance).toBe(0);
    expect(summary.highlights).toEqual([]);
  });
});
