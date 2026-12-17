import { JOURNAL_CATEGORIES } from "./domain/journalEntry.js";
import { ChronicleSummaryCard } from "./features/chronicles/components/ChronicleSummaryCard.js";
import { EntryComposer } from "./features/chronicles/components/EntryComposer.js";
import { EntryFeed } from "./features/chronicles/components/EntryFeed.js";
import { HybridSearchBar } from "./features/chronicles/components/HybridSearchBar.js";
import { useChronicleWorkbench } from "./features/chronicles/hooks/useChronicleWorkbench.js";
import { SectionPanel } from "./shared/ui/SectionPanel.js";

export function App() {
  const {
    visibleEntries,
    selectedCategory,
    setSelectedCategory,
    summary,
    isLoading,
    loadError,
    addEntry,
    toggleTodo,
  } = useChronicleWorkbench();

  return (
    <main
      style={{
        maxWidth: "960px",
        margin: "0 auto",
        padding: "24px 16px",
        display: "grid",
        gap: "18px",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      <header>
        <h1 style={{ margin: 0, fontSize: "1.6rem" }}>
          Daily Chronicles & Journal Workbench
        </h1>
        <p style={{ margin: "4px 0 0", color: "#57606a" }}>
          Personal diary, to-dos, learnings, scripture, people met, and observations
          backed by PostgreSQL + pgvector hybrid search.
        </p>
      </header>

      <nav
        aria-label="Journal Categories"
        style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}
      >
        {JOURNAL_CATEGORIES.map((category) => {
          const active = category === selectedCategory;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              style={{
                padding: "6px 12px",
                borderRadius: "6px",
                border: active ? "1px solid #0969da" : "1px solid #d0d7de",
                backgroundColor: active ? "#0969da" : "#ffffff",
                color: active ? "#ffffff" : "#24292f",
                fontWeight: active ? 600 : 400,
                textTransform: "capitalize",
                cursor: "pointer",
              }}
            >
              {category}
            </button>
          );
        })}
      </nav>

      {loadError ? (
        <p role="alert" style={{ color: "#cf222e", margin: 0 }}>
          {loadError}
        </p>
      ) : null}

      <SectionPanel
        title="Smart Hybrid Search"
        subtitle="Combines PostgreSQL full-text search (tsvector) with 384-d semantic similarity (pgvector)."
      >
        <HybridSearchBar activeCategory={selectedCategory} />
      </SectionPanel>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: "18px",
        }}
      >
        <SectionPanel
          title="New Journal Entry"
          subtitle="Automatically chunked and embedded locally on save."
        >
          <EntryComposer
            key={selectedCategory}
            defaultCategory={selectedCategory}
            onSubmitEntry={addEntry}
          />
        </SectionPanel>

        <SectionPanel
          title={summary.title}
          subtitle="Category roll-up, significance average, and recent highlights."
        >
          {isLoading ? (
            <p style={{ color: "#57606a", margin: 0 }}>Loading chronicle...</p>
          ) : (
            <ChronicleSummaryCard summary={summary} />
          )}
        </SectionPanel>
      </div>

      <SectionPanel
        title={`Entries — ${selectedCategory}`}
        subtitle="Persisted in PostgreSQL; to-do items can be checked off live."
      >
        {isLoading ? (
          <p style={{ color: "#57606a", margin: 0 }}>Loading entries...</p>
        ) : (
          <EntryFeed entries={visibleEntries} onToggleTodo={toggleTodo} />
        )}
      </SectionPanel>
    </main>
  );
}

export default App;
