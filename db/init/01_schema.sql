CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS journal_entries (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entry_date      DATE NOT NULL DEFAULT CURRENT_DATE,
    category        VARCHAR(24) NOT NULL CHECK (
                        category IN ('diary', 'todo', 'learning', 'scripture', 'people', 'observation')
                    ),
    title           VARCHAR(200) NOT NULL,
    content         TEXT NOT NULL,
    importance      SMALLINT NOT NULL DEFAULT 3 CHECK (importance BETWEEN 1 AND 5),
    is_completed    BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_journal_entries_category_date
    ON journal_entries (category, entry_date DESC, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_journal_entries_entry_date
    ON journal_entries (entry_date DESC);

CREATE TABLE IF NOT EXISTS chronicle_summaries (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category            VARCHAR(24) NOT NULL UNIQUE CHECK (
                            category IN ('diary', 'todo', 'learning', 'scripture', 'people', 'observation')
                        ),
    title               VARCHAR(240) NOT NULL,
    synthesized_notes   TEXT NOT NULL,
    total_entries       INTEGER NOT NULL DEFAULT 0,
    average_importance  NUMERIC(3, 1) NOT NULL DEFAULT 0.0,
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS entry_chunks (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entry_id        UUID NOT NULL REFERENCES journal_entries(id) ON DELETE CASCADE,
    chunk_index     INTEGER NOT NULL,
    content         TEXT NOT NULL,
    search_vector   TSVECTOR GENERATED ALWAYS AS (to_tsvector('english', content)) STORED,
    embedding       vector(384),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (entry_id, chunk_index)
);

CREATE INDEX IF NOT EXISTS idx_entry_chunks_search_vector
    ON entry_chunks USING GIN (search_vector);

CREATE INDEX IF NOT EXISTS idx_entry_chunks_embedding_hnsw
    ON entry_chunks USING hnsw (embedding vector_cosine_ops);

INSERT INTO journal_entries (id, entry_date, category, title, content, importance, is_completed)
VALUES
    (
        'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1',
        CURRENT_DATE,
        'scripture',
        'Morning Reflection — Psalm 90:12',
        'Reflecting on numbering our days aright to gain a heart of wisdom; prioritizing quiet focus and gratitude before checking messages.',
        5,
        FALSE
    ),
    (
        'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2',
        CURRENT_DATE,
        'todo',
        'Review architecture notes & call family',
        'Finish setting up local PostgreSQL journal schema, take an evening walk, and call parents to check in.',
        4,
        FALSE
    ),
    (
        'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb3',
        CURRENT_DATE,
        'people',
        'Coffee catch-up with Daniel',
        'Met Daniel to discuss career transitions, patience during seasons of change, and mentoring younger engineers.',
        4,
        FALSE
    ),
    (
        'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb4',
        CURRENT_DATE,
        'learning',
        'Hybrid Search combines exact recall with meaning',
        'Combining full-text search with vector embeddings lets a personal journal surface both exact verse references and thematic memories.',
        5,
        FALSE
    )
ON CONFLICT (id) DO NOTHING;
