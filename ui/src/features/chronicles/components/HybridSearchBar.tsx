import { useState, type FormEvent } from "react";
import {
  searchHybridChronicles,
  type HybridSearchHit,
} from "../../../api/chronicleApi.js";
import type { JournalCategory } from "../../../domain/journalEntry.js";

interface HybridSearchBarProps {
  readonly activeCategory: JournalCategory;
}

export function HybridSearchBar({ activeCategory }: HybridSearchBarProps) {
  const [queryText, setQueryText] = useState("");
  const [scopeToCategory, setScopeToCategory] = useState(false);
  const [results, setResults] = useState<readonly HybridSearchHit[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = queryText.trim();
    if (!trimmed) {
      return;
    }

    setErrorMessage(null);
    setIsSearching(true);
    setHasSearched(true);

    try {
      const hits = await searchHybridChronicles({
        query: trimmed,
        category: scopeToCategory ? activeCategory : undefined,
        limit: 8,
      });
      setResults(hits);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Unable to run hybrid search."
      );
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  }

  return (
    <div style={{ display: "grid", gap: "12px" }}>
      <form onSubmit={handleSearch} style={{ display: "grid", gap: "8px" }}>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <input
            type="search"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Search by keyword or meaning (e.g., Psalm 90, patience, walk)..."
            style={{ flex: "1 1 260px", padding: "8px 10px" }}
          />
          <button
            type="submit"
            disabled={isSearching}
            style={{ padding: "8px 14px", fontWeight: 600, cursor: "pointer" }}
          >
            {isSearching ? "Searching..." : "Hybrid Search"}
          </button>
        </div>

        <label
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            fontSize: "0.85rem",
            color: "#57606a",
            cursor: "pointer",
          }}
        >
          <input
            type="checkbox"
            checked={scopeToCategory}
            onChange={(e) => setScopeToCategory(e.target.checked)}
          />
          Scope search to active category ({activeCategory})
        </label>
      </form>

      {errorMessage ? (
        <p role="alert" style={{ color: "#cf222e", margin: 0, fontSize: "0.9rem" }}>
          {errorMessage}
        </p>
      ) : null}

      {hasSearched && !isSearching && results.length === 0 && !errorMessage ? (
        <p style={{ color: "#57606a", margin: 0, fontSize: "0.9rem" }}>
          No matching journal chunks found.
        </p>
      ) : null}

      {results.length > 0 ? (
        <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "8px" }}>
          {results.map((hit) => (
            <li
              key={hit.chunk_id}
              style={{
                border: "1px solid #e5e7eb",
                borderRadius: "6px",
                padding: "10px 12px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "8px",
                  flexWrap: "wrap",
                  fontSize: "0.8rem",
                }}
              >
                <span>
                  <strong style={{ textTransform: "uppercase", color: "#0969da" }}>
                    {hit.category}
                  </strong>{" "}
                  · {hit.entry_date} · <strong>{hit.title}</strong>
                </span>
                <span style={{ color: "#57606a" }}>
                  Hybrid: <strong>{hit.hybrid_score.toFixed(3)}</strong> (Lex:{" "}
                  {hit.lexical_score.toFixed(3)} · Vec: {hit.vector_score.toFixed(3)})
                </span>
              </div>
              <p style={{ margin: "6px 0 0", fontSize: "0.9rem" }}>{hit.snippet}</p>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
