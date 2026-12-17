import type { JournalEntry } from "../../../domain/journalEntry.js";

interface EntryFeedProps {
  readonly entries: readonly JournalEntry[];
  readonly onToggleTodo?: (entryId: string) => Promise<void>;
}

export function EntryFeed({ entries, onToggleTodo }: EntryFeedProps) {
  if (entries.length === 0) {
    return (
      <p style={{ color: "#57606a", margin: 0 }}>
        No entries in this category yet. Use the composer above to record one.
      </p>
    );
  }

  return (
    <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "10px" }}>
      {entries.map((entry) => (
        <li
          key={entry.id}
          style={{
            border: "1px solid #e5e7eb",
            borderRadius: "6px",
            padding: "12px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "8px",
              flexWrap: "wrap",
            }}
          >
            <div>
              <span
                style={{
                  fontSize: "0.75rem",
                  textTransform: "uppercase",
                  fontWeight: 700,
                  marginRight: "8px",
                  color: "#0969da",
                }}
              >
                {entry.category}
              </span>
              <strong>{entry.title}</strong>
            </div>
            <span style={{ fontSize: "0.8rem", color: "#57606a" }}>
              {entry.entry_date} · Significance {entry.importance}/5
            </span>
          </div>

          <p
            style={{
              margin: "8px 0 0",
              textDecoration:
                entry.category === "todo" && entry.is_completed ? "line-through" : "none",
              color:
                entry.category === "todo" && entry.is_completed ? "#6e7781" : "inherit",
            }}
          >
            {entry.content}
          </p>

          {entry.category === "todo" && onToggleTodo ? (
            <label
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                marginTop: "8px",
                fontSize: "0.85rem",
                cursor: "pointer",
              }}
            >
              <input
                type="checkbox"
                checked={entry.is_completed}
                onChange={() => void onToggleTodo(entry.id)}
              />
              {entry.is_completed ? "Completed" : "Mark completed"}
            </label>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
