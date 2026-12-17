from functools import lru_cache
from fastembed import TextEmbedding
from .config import settings

DEFAULT_EMBEDDING_MODEL = "BAAI/bge-small-en-v1.5"


@lru_cache(maxsize=1)
def get_embedding_model() -> TextEmbedding:
    """Loads and caches the local 384-dim ONNX embedding model once per process."""
    return TextEmbedding(model_name=DEFAULT_EMBEDDING_MODEL)


def chunk_journal_text(
    title: str,
    content: str,
    max_chars: int = 280,
    overlap_words: int = 6,
) -> list[str]:
    """Splits journal title + content cleanly on word boundaries with slight overlap."""
    text = f"{title}. {content}".strip()
    if len(text) <= max_chars:
        return [text]

    words = text.split()
    chunks: list[str] = []
    start_idx = 0

    while start_idx < len(words):
        current_words: list[str] = []
        current_len = 0
        idx = start_idx

        while idx < len(words):
            word = words[idx]
            added_len = len(word) + (1 if current_words else 0)
            if current_words and current_len + added_len > max_chars:
                break
            current_words.append(word)
            current_len += added_len
            idx += 1

        chunks.append(" ".join(current_words))
        if idx >= len(words):
            break
        start_idx = max(start_idx + 1, idx - overlap_words)

    return chunks


def compute_embedding(text: str, dim: int = settings.embedding_dim) -> list[float]:
    """Computes a 384-dim semantic embedding locally via fastembed."""
    clean = text.strip()
    if not clean:
        return [0.0] * dim

    model = get_embedding_model()
    vector = next(model.embed([clean])).tolist()
    if len(vector) != dim:
        raise ValueError(f"Expected embedding dim {dim}, got {len(vector)}")
    return vector
