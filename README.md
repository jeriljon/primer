# Daily Chronicles & Journal Workbench (`primer`)

A local-first, full-stack **personal knowledge & daily journaling system** featuring **Hybrid Retrieval (Lexical + Semantic Vector Search)** powered by PostgreSQL 17, `pgvector`, and local ONNX embeddings (`fastembed`).

Built as a reference architecture demonstrating end-to-end systems design across **Business Architecture**, **Data & Vector Modeling**, **API Design**, **Type-Safe Frontend Engineering**, and **Architecture Decision Records (ADRs)**.

---

## 1. Problem Statement & Reasoning

Personal notes, daily diaries, scripture reflections, meeting logs, and to-do items quickly become fragmented across unsearchable silos. Traditional note-taking apps force a trade-off:
* **Pure Keyword Search (Lexical):** Excels at exact identifiers (e.g., *"Psalm 90:12"*, *"Daniel"*), but fails when you remember a *concept* rather than the exact words (e.g., *"gratitude during difficult weeks"*).
* **Pure Vector Search (Semantic):** Captures conceptual similarity, but struggles with exact proper nouns, verse numbers, dates, and rare acronyms.
* **Cloud-Dependent AI Notes:** Sending personal reflections and private conversations to external LLM/embedding APIs introduces privacy risk, recurring token cost, and network latency.

**The Solution:** A **100% local-first Hybrid Search Workbench** that combines PostgreSQL full-text search (`ts_rank_cd` over `TSVECTOR` + `GIN`) with 384-dimensional dense vector similarity (`pgvector` cosine distance over `HNSW`), executed in a single transactional database without external cloud API dependencies.

---

## 2. Business Architecture

### Core Capabilities
| Capability | Description | Value Delivered |
| :--- | :--- | :--- |
| **Chronicle Capture** | Structured journaling across 6 domains: `diary`, `todo`, `learning`, `scripture`, `people`, `observation` | Eliminates context switching; preserves life signals in one chronological ledger |
| **Significance Scoring** | 1–5 importance rating (`1 = Routine`, `5 = Key Chronicle`) | Enables roll-up prioritization and milestone tracking per category |
| **Action Tracking** | Built-in `is_completed` toggle for `todo` items | Lightweight task execution without a separate project management tool |
| **Chronicle Synthesis** | Real-time category roll-ups (entry counts, open to-dos, avg significance, recent highlights) | Transforms raw notes into digestible periodic summaries |
| **Hybrid Retrieval** | Combined lexical + semantic search with transparent score breakdowns | Guarantees both exact recall and thematic discovery with zero data egress |

### User Flows
1. **Capture & Index:** User records an entry (`entry_date`, `category`, `title`, `content`, `importance`) → Backend atomically persists the entry, chunks text on word boundaries with overlap, computes 384-d embeddings locally via `fastembed`, and stores chunks in PostgreSQL.
2. **Track & Execute:** User switches to the `todo` tab and toggles completion (`PATCH /entries/{id}/toggle`), updating both persistence and the category roll-up summary.
3. **Discover & Synthesize:** User queries by exact phrase or conceptual theme (`GET /search/hybrid`), optionally scoped to the active category, and inspects lexical, vector, and combined hybrid scores.

---

## 3. Functional & Non-Functional Requirements

### Functional Requirements (FR)
* **FR-1 Category Navigation:** Filter entries across `diary`, `todo`, `learning`, `scripture`, `people`, and `observation`.
* **FR-2 Daily Entry Capture:** Persist journal entries with date, category, title, content, and importance rating (1–5).
* **FR-3 To-Do Completion Toggle:** Toggle `is_completed` state directly from the feed via `PATCH /entries/{id}/toggle`.
* **FR-4 Automatic Chunking & Embedding:** Split longer entries cleanly on word boundaries (`max_chars=280`, `overlap_words=6`) and generate 384-d vectors automatically on save and on startup backfill.
* **FR-5 Category Roll-Up:** Aggregate entry totals, open to-dos, average importance, and top 5 highlights per category (`GET /chronicles/{category}`).
* **FR-6 Hybrid Search:** Rank chunks using a weighted hybrid score (`0.55 * lexical + 0.45 * vector`) with optional category filtering (`GET /search/hybrid`).

### Non-Functional Requirements (NFR)
* **NFR-1 Privacy & Local-First Execution:** All journal data and `BAAI/bge-small-en-v1.5` ONNX embeddings run locally with zero external API calls.
* **NFR-2 End-to-End Type Safety:** Strict TypeScript compiler checks on the frontend, Pydantic v2 validation in FastAPI, and PostgreSQL `CHECK` constraints at the storage layer.
* **NFR-3 Low-Latency Indexed Retrieval:** `GIN` index for `tsvector` full-text search and `HNSW` index (`vector_cosine_ops`) for approximate nearest-neighbor vector search.
* **NFR-4 Modularity & Evolvability:** Clean separation between `domain/`, `api/`, `features/`, and `shared/ui/` to enable seamless future migration to Next.js App Router or local LLM synthesis.

---

## 4. Technology Architecture

```text
┌─────────────────────────────────────────────────────────────────┐
│                    Frontend (ui/ — Port 5173)                   │
│       React 19 · TypeScript (Strict) · Vite · Vitest            │
│   ┌───────────────┐  ┌───────────────────┐  ┌───────────────┐   │
│   │ EntryComposer │  │ HybridSearchBar   │  │ EntryFeed /   │   │
│   │               │  │ (Lex+Vec Scores)  │  │ ChronicleCard │   │
│   └───────┬───────┘  └─────────┬─────────┘  └───────┬───────┘   │
│           └────────────────────┼────────────────────┘           │
│                     useChronicleWorkbench                       │
│                        src/api/chronicleApi.ts                  │
└────────────────────────────────┬────────────────────────────────┘
                                 │ REST / JSON (CORS)
┌────────────────────────────────▼────────────────────────────────┐
│                   Backend (backend/ — Port 8000)                │
│         FastAPI · SQLAlchemy 2 · Pydantic v2 · fastembed        │
│   ┌───────────────┐  ┌───────────────────┐  ┌───────────────┐   │
│   │ CRUD & Toggle │  │ Word-Aware Chunk  │  │ Hybrid Search │   │
│   │ /entries      │  │ + ONNX Embeddings │  │ /search/hybrid│   │
│   │ /chronicles   │  │ (bge-small-en)    │  │ (FULL OUTER)  │   │
│   └───────┬───────┘  └─────────┬─────────┘  └───────┬───────┘   │
└───────────┼────────────────────┼────────────────────┼───────────┘
            └────────────────────┼────────────────────┘
                                 │ psycopg (v3)
┌────────────────────────────────▼────────────────────────────────┐
│            Data Layer (Docker — Port 5432)                      │
│          PostgreSQL 17 + pgvector 0.8.7                         │
│   • journal_entries      (B-tree on category, entry_date)       │
│   • chronicle_summaries  (category roll-ups)                    │
│   • entry_chunks         (GIN on tsvector + HNSW on vector 384) │
└─────────────────────────────────────────────────────────────────┘
```

### API Surface
| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/health` | Service liveness check |
| `GET` | `/entries` | List journal entries (optional `?category=` filter) |
| `POST` | `/entries` | Create entry, chunk text, compute 384-d embeddings, persist |
| `PATCH` | `/entries/{entry_id}/toggle` | Toggle `is_completed` status for a to-do item |
| `GET` | `/chronicles/{category}` | Retrieve category roll-up summary and recent highlights |
| `GET` | `/search/hybrid` | Weighted lexical + semantic search (`?q=&category=&limit=`) |

---

## 5. Data Architecture

### Entity-Relationship & Vector Model
* **`journal_entries`**: Core chronological ledger (`id UUID PK`, `entry_date DATE`, `category VARCHAR(24) CHECK`, `title VARCHAR(200)`, `content TEXT`, `importance SMALLINT CHECK 1..5`, `is_completed BOOLEAN`, `created_at TIMESTAMPTZ`).
* **`chronicle_summaries`**: Schema-ready materialized roll-up table keyed uniquely by `category` for future pre-computed/LLM-synthesized summaries.
* **`entry_chunks`**: Normalized retrieval table (`id UUID PK`, `entry_id FK -> journal_entries ON DELETE CASCADE`, `chunk_index INT`, `content TEXT`, `search_vector TSVECTOR GENERATED ALWAYS AS (to_tsvector('english', content)) STORED`, `embedding vector(384)`, `UNIQUE(entry_id, chunk_index)`).

### Hybrid Scoring Formula
Implemented via a SQL `FULL OUTER JOIN` across `lexical` and `semantic` CTEs so matches appearing in *either* index are surfaced and scored transparently:

$$\text{hybrid\_score} = (0.55 \times \text{ts\_rank\_cd}) + (0.45 \times \max(0, 1 - \text{cosine\_distance}))$$

* **Lexical Index:** `GIN` on generated `TSVECTOR` (`english` dictionary).
* **Vector Index:** `HNSW` using `vector_cosine_ops` on `vector(384)`.

---

## 6. Architecture Decision Records (ADRs)

### ADR-001: PostgreSQL + `pgvector` over a Dedicated Vector Database
* **Status:** Accepted
* **Context:** Hybrid search requires both relational filtering (`category`, `entry_date`), full-text search (`tsvector`), and approximate nearest-neighbor vector search.
* **Decision:** Use PostgreSQL 17 with `pgvector` 0.8.7 (`GIN` + `HNSW`) inside a single Docker container instead of pairing Postgres with Pinecone, Qdrant, or Weaviate.
* **Consequences:**
  * *Pros:* Single source of truth, ACID consistency between `journal_entries` and `entry_chunks` (`ON DELETE CASCADE`), zero sync drift, simpler ops footprint.
  * *Cons:* Scales vertically before requiring read replicas or dedicated vector sharding (acceptable for personal/team-scale datasets).

### ADR-002: Local ONNX Embeddings (`fastembed` / `BAAI/bge-small-en-v1.5`) over Cloud APIs
* **Status:** Accepted
* **Context:** Personal journals contain sensitive thoughts, family details, and private conversations.
* **Decision:** Use `fastembed` with the cached 384-d `BAAI/bge-small-en-v1.5` model running locally on CPU via ONNX Runtime (`@lru_cache(maxsize=1)`).
* **Consequences:**
  * *Pros:* 100% data privacy, zero per-token API cost, offline capability, fast inference, compact 384-d vectors (low memory footprint in HNSW).
  * *Cons:* Slightly lower semantic nuance than large 1536/3072-d proprietary models; mitigated by hybrid lexical fusion.

### ADR-003: Weighted Linear Fusion (`0.55 Lexical / 0.45 Vector`) via `FULL OUTER JOIN`
* **Status:** Accepted
* **Context:** Users search both exact references (*"Psalm 90"*, *"Daniel"*) and thematic ideas (*"patience in change"*).
* **Decision:** Fuse `ts_rank_cd` and cosine similarity with fixed weights (`0.55 / 0.45`) in SQL and expose all three scores in the UI for explainability.
* **Consequences:**
  * *Pros:* High explainability during debugging and interviews; catches both exact-match and semantic-only hits.
  * *Cons:* Raw `ts_rank_cd` is unbounded relative to `[0, 1]` cosine similarity; future evolution can swap in **Reciprocal Rank Fusion (RRF)** or **min-max normalization**.

### ADR-004: Word-Aware Overlapping Chunking (`max_chars=280`, `overlap_words=6`)
* **Status:** Accepted
* **Context:** Arbitrary character slicing breaks words and separates context across chunk boundaries.
* **Decision:** Prepend `title` to `content` and split on whitespace boundaries with a 6-word overlap window.
* **Consequences:**
  * *Pros:* Preserves semantic continuity and ensures every chunk carries its entry title context.
  * *Cons:* Slightly increases chunk count on very long entries (negligible for daily journaling).

### ADR-005: Strict TypeScript + Decoupled Domain/Feature Architecture
* **Status:** Accepted
* **Context:** The application is designed as a pedagogical, commit-by-commit build that can evolve toward Next.js App Router and LLM synthesis.
* **Decision:** Isolate pure domain types (`src/domain/`), business logic (`src/chronicle/`), API clients (`src/api/`), and UI components (`src/features/chronicles/`), validated by `tsc --noEmit` and `vitest`.
* **Consequences:**
  * *Pros:* Core summarizer logic is unit-testable in milliseconds without DOM/browser overhead; API layer can be swapped with minimal UI changes.

---

## 7. Repository Structure

```text
primer/
├── docs/
│   └── requirements.md              # Functional & non-functional requirements
├── db/
│   └── init/
│       └── 01_schema.sql            # Tables, CHECK constraints, GIN/HNSW indexes, seed data
├── backend/
│   ├── .env.example                 # Environment variable template
│   └── app/
│       ├── config.py                # Pydantic settings
│       ├── db.py                    # SQLAlchemy engine & session factory
│       ├── models.py                # ORM models (JournalEntry, ChronicleSummary, EntryChunk)
│       ├── schemas.py               # Pydantic v2 request/response contracts
│       ├── chunking.py              # Word-aware chunking + cached fastembed model
│       ├── search.py                # PostgreSQL hybrid search SQL query
│       └── main.py                  # FastAPI routes, CORS & startup chunk backfill
├── ui/
│   └── src/
│       ├── domain/                  # Core types & constants (journalEntry.ts)
│       ├── chronicle/               # Pure summarizer logic + Vitest unit tests
│       ├── api/                     # Typed REST client (chronicleApi.ts)
│       ├── shared/ui/               # Reusable SectionPanel primitive
│       ├── features/chronicles/     # EntryComposer, EntryFeed, HybridSearchBar, hook
│       └── App.tsx                  # Workbench shell
├── docker-compose.yml               # PostgreSQL 17 + pgvector container
└── README.md
```

---

## 8. Local Setup & Verification

### 1. Start PostgreSQL + `pgvector`
```bash
docker compose up -d
docker compose ps
```

### 2. Start the FastAPI Backend
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install "fastapi[standard]" sqlalchemy "psycopg[binary]" pgvector pydantic-settings fastembed
cp .env.example .env
fastapi dev app/main.py
```
* Open interactive API docs at `http://127.0.0.1:8000/docs`.

### 3. Start the React + TypeScript Frontend
```bash
cd ui
npm install
npm run typecheck
npm test
npm run dev
```
* Open the workbench at `http://localhost:5173/`.

---

## 9. Roadmap & Evolution Paths
* **Retrieval Quality:** Replace linear weighting with **Reciprocal Rank Fusion (RRF)** and add an evaluation harness (Recall@K / MRR) over labeled personal queries.
* **Filtering:** Add `entry_date` range pickers and multi-tag filtering in both FastAPI and React.
* **Synthesis:** Integrate a local LLM (e.g., via Ollama) to populate `chronicle_summaries` with weekly/monthly narrative reflections.
* **Platform:** Migrate the frontend shell to Next.js App Router and add GitHub Actions CI for `typecheck`, `vitest`, and `pytest`.

---

## 10. Git Commit & Push

```bash
git add README.md
git commit -m "docs: add comprehensive architecture, data model, and ADR documentation to README"
git push origin main
```