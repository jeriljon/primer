import type { ChronicleSummary } from "../../../domain/journalEntry.js";

interface ChronicleSummaryCardProps {
  readonly summary: ChronicleSummary;
}

export function ChronicleSummaryCard({ summary }: ChronicleSummaryCardProps) {
  return (
    <div style={{ display: "grid", gap: "10px" }}>
      <div
        style={{
          display: "flex",
          gap: "16px",
          flexWrap: "wrap",
          fontSize: "0.9rem",
          color: "#57606a",
        }}
      >
        <span>
          Entries: <strong>{summary.total_entries}</strong>
        </span>
        <span>
          Avg Significance: <strong>{summary.average_importance}</strong> / 5
        </span>
        {summary.category === "todo" ? (
          <span>
            Open To-Dos: <strong>{summary.open_todos}</strong>
          </span>
        ) : null}
      </div>

      <p style={{ margin: 0 }}>{summary.synthesized_notes}</p>

      {summary.highlights.length > 0 ? (
        <ul style={{ margin: 0, paddingLeft: "18px", display: "grid", gap: "6px" }}>
          {summary.highlights.map((item, idx) => (
            <li key={idx} style={{ fontSize: "0.9rem" }}>
              {item}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
