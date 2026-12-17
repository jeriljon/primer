from datetime import date, datetime
from typing import Literal
import uuid
from pydantic import BaseModel, ConfigDict, Field

JournalCategory = Literal[
    "diary",
    "todo",
    "learning",
    "scripture",
    "people",
    "observation",
]


class JournalEntryCreate(BaseModel):
    entry_date: date = Field(default_factory=date.today)
    category: JournalCategory
    title: str = Field(min_length=1, max_length=200)
    content: str = Field(min_length=1, max_length=8000)
    importance: int = Field(default=3, ge=1, le=5)
    is_completed: bool = False


class JournalEntryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    entry_date: date
    category: JournalCategory
    title: str
    content: str
    importance: int
    is_completed: bool
    created_at: datetime


class ChronicleSummaryOut(BaseModel):
    category: JournalCategory
    title: str
    total_entries: int
    open_todos: int
    average_importance: float
    highlights: list[str]
    synthesized_notes: str


class HybridSearchHit(BaseModel):
    chunk_id: uuid.UUID
    entry_id: uuid.UUID
    entry_date: date
    category: JournalCategory
    title: str
    snippet: str
    lexical_score: float
    vector_score: float
    hybrid_score: float
