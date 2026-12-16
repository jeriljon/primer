# Daily Chronicles — Personal Journal & Hybrid Search Workbench

## 1. Purpose & Vision
A personal daily journal and chronicle application inspired by keeping a faithful record of daily life—capturing personal diary entries, to-do items, lessons learned, scripture verses and reflections, people met, and everyday observations.

The system preserves the same full-stack architecture (React + TypeScript, FastAPI, PostgreSQL + pgvector, and local 384-dim semantic embeddings) while organizing data around personal journaling and hybrid retrieval.

## 2. Functional Requirements
- **FR-1 Category Navigation:** Browse and filter journal entries across six categories: `diary`, `todo`, `learning`, `scripture`, `people`, and `observation`.
- **FR-2 Daily Entry Capture:** Create journal entries with `entry_date`, `category`, `title`, `content`, `importance` (1–5), `people_mentioned` / tags, and `is_completed` (for `todo` items).
- **FR-3 To-Do Completion Toggle:** Mark `todo` entries as completed or pending (`PATCH /entries/{id}/toggle`).
- **FR-4 Automatic Chunking & Local Embeddings:** Split longer journal reflections cleanly on word boundaries with overlap and store `TSVECTOR` + `vector(384)` chunks in `entry_chunks`.
- **FR-5 Category & Chronicle Synthesis:** Aggregate entries per category (`GET /chronicles/{category}`) showing total count, average importance, open to-dos, and recent highlights.
- **FR-6 Smart Hybrid Search:** Search across all journal entries or within a specific category (`GET /search/hybrid`) combining PostgreSQL full-text ranking (`ts_rank_cd`) and `pgvector` cosine similarity, displaying lexical, vector, and combined scores.

## 3. Non-Functional Requirements
- **NFR-1 Type Safety & Validation:** Strict TypeScript compiler checks on the frontend (`strict: true`, `noUncheckedIndexedAccess: true`), Pydantic v2 validation in FastAPI, and PostgreSQL `CHECK` constraints.
- **NFR-2 Privacy & Local-First Execution:** All personal journal data and 384-dimensional embeddings (`BAAI/bge-small-en-v1.5` via `fastembed`) run 100% locally in Docker and Python with zero external cloud API dependencies.
- **NFR-3 Fast Hybrid Indexing:** Uses PostgreSQL `GIN` index for full-text search and `HNSW` index (`vector_cosine_ops`) for semantic retrieval.
- **NFR-4 Modular Evolution:** Decoupled `domain/`, `api/`, and `features/` layers ready for future Next.js App Router migration and local LLM reflection summaries.

## 4. Relational & Vector Data Model
- `journal_entries`: Core daily records (`id`, `entry_date`, `category`, `title`, `content`, `importance`, `is_completed`, `created_at`).
- `chronicle_summaries`: Aggregated category/period overviews (`id`, `category`, `title`, `summary_text`, `total_entries`, `updated_at`).
- `entry_chunks`: Searchable chunks (`id`, `entry_id`, `chunk_index`, `content`, `search_vector TSVECTOR`, `embedding vector(384)`, `created_at`).
