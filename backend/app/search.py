from sqlalchemy import text
from sqlalchemy.orm import Session
from .chunking import compute_embedding
from .schemas import HybridSearchHit


def hybrid_search_chunks(
    db: Session,
    query: str,
    category: str | None = None,
    limit: int = 8,
) -> list[HybridSearchHit]:
    query_vec = compute_embedding(query)
    vec_literal = "[" + ",".join(f"{x:.6f}" for x in query_vec) + "]"

    category_filter = "AND j.category = :category" if category else ""

    sql = text(
        f"""
        WITH lexical AS (
            SELECT
                c.id AS chunk_id,
                c.entry_id,
                j.entry_date,
                j.category,
                j.title,
                c.content AS snippet,
                ts_rank_cd(c.search_vector, plainto_tsquery('english', :query)) AS lex_rank
            FROM entry_chunks c
            JOIN journal_entries j ON j.id = c.entry_id
            WHERE c.search_vector @@ plainto_tsquery('english', :query)
            {category_filter}
        ),
        semantic AS (
            SELECT
                c.id AS chunk_id,
                c.entry_id,
                j.entry_date,
                j.category,
                j.title,
                c.content AS snippet,
                GREATEST(0.0, 1.0 - (c.embedding <=> CAST(:vec AS vector))) AS vec_sim
            FROM entry_chunks c
            JOIN journal_entries j ON j.id = c.entry_id
            WHERE c.embedding IS NOT NULL
            {category_filter}
        ),
        combined AS (
            SELECT
                COALESCE(l.chunk_id, s.chunk_id) AS chunk_id,
                COALESCE(l.entry_id, s.entry_id) AS entry_id,
                COALESCE(l.entry_date, s.entry_date) AS entry_date,
                COALESCE(l.category, s.category) AS category,
                COALESCE(l.title, s.title) AS title,
                COALESCE(l.snippet, s.snippet) AS snippet,
                COALESCE(l.lex_rank, 0.0) AS lexical_score,
                COALESCE(s.vec_sim, 0.0) AS vector_score,
                (0.55 * COALESCE(l.lex_rank, 0.0)) + (0.45 * COALESCE(s.vec_sim, 0.0)) AS hybrid_score
            FROM lexical l
            FULL OUTER JOIN semantic s ON l.chunk_id = s.chunk_id
        )
        SELECT *
        FROM combined
        ORDER BY hybrid_score DESC
        LIMIT :limit
        """
    )

    params: dict[str, object] = {
        "query": query,
        "vec": vec_literal,
        "limit": limit,
    }
    if category:
        params["category"] = category

    rows = db.execute(sql, params).mappings().all()

    return [
        HybridSearchHit(
            chunk_id=row["chunk_id"],
            entry_id=row["entry_id"],
            entry_date=row["entry_date"],
            category=row["category"],
            title=row["title"],
            snippet=row["snippet"],
            lexical_score=round(float(row["lexical_score"]), 4),
            vector_score=round(float(row["vector_score"]), 4),
            hybrid_score=round(float(row["hybrid_score"]), 4),
        )
        for row in rows
    ]
