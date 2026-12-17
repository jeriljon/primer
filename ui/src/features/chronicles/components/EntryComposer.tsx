import { useState, type FormEvent } from "react";
import {
  DEFAULT_IMPORTANCE,
  JOURNAL_CATEGORIES,
  type ImportanceRating,
  type JournalCategory,
} from "../../../domain/journalEntry.js";
import type { NewJournalEntryInput } from "../hooks/useChronicleWorkbench.js";

interface EntryComposerProps {
  readonly defaultCategory: JournalCategory;
  readonly onSubmitEntry: (
    input: NewJournalEntryInput
  ) => Promise<{ ok: true } | { ok: false; error: string }>;
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function EntryComposer({
  defaultCategory,
  onSubmitEntry,
}: EntryComposerProps) {
  const [entryDate, setEntryDate] = useState<string>(todayIso);
  const [category, setCategory] = useState<JournalCategory>(defaultCategory);
  const [importance, setImportance] = useState<ImportanceRating>(DEFAULT_IMPORTANCE);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    const result = await onSubmitEntry({
      entryDate,
      category,
      importance,
      title,
      content,
    });

    setIsSubmitting(false);

    if (!result.ok) {
      setErrorMessage(result.error);
      return;
    }

    setTitle("");
    setContent("");
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "grid", gap: "10px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px" }}>
        <label style={{ display: "grid", gap: "4px", fontSize: "0.85rem" }}>
          Date
          <input
            type="date"
            value={entryDate}
            onChange={(e) => setEntryDate(e.target.value)}
            required
          />
        </label>

        <label style={{ display: "grid", gap: "4px", fontSize: "0.85rem" }}>
          Category
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as JournalCategory)}
          >
            {JOURNAL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </label>

        <label style={{ display: "grid", gap: "4px", fontSize: "0.85rem" }}>
          Significance (1-5)
          <select
            value={String(importance)}
            onChange={(e) =>
              setImportance(Number(e.target.value) as ImportanceRating)
            }
          >
            <option value="1">1 - Routine</option>
            <option value="2">2 - Minor</option>
            <option value="3">3 - Notable</option>
            <option value="4">4 - Important</option>
            <option value="5">5 - Key Chronicle</option>
          </select>
        </label>
      </div>

      <label style={{ display: "grid", gap: "4px", fontSize: "0.85rem" }}>
        Title / Verse / Person / Task
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Psalm 23 reflection, Coffee with Sam, Evening walk"
          required
        />
      </label>

      <label style={{ display: "grid", gap: "4px", fontSize: "0.85rem" }}>
        Journal Entry / Notes
        <textarea
          rows={4}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write your personal notes, reflections, action items, or observations..."
          required
        />
      </label>

      {errorMessage ? (
        <p role="alert" style={{ color: "#cf222e", margin: 0, fontSize: "0.9rem" }}>
          {errorMessage}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isSubmitting}
        style={{ padding: "8px 14px", fontWeight: 600, cursor: "pointer" }}
      >
        {isSubmitting ? "Saving Entry..." : "Save to Chronicle"}
      </button>
    </form>
  );
}
