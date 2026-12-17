from datetime import date, datetime
import uuid
from pgvector.sqlalchemy import Vector
from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Date,
    ForeignKey,
    Integer,
    Numeric,
    SmallInteger,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from .config import settings
from .db import Base


class JournalEntry(Base):
    __tablename__ = "journal_entries"
    __table_args__ = (
        CheckConstraint(
            "category IN ('diary', 'todo', 'learning', 'scripture', 'people', 'observation')",
            name="ck_journal_entry_category",
        ),
        CheckConstraint("importance BETWEEN 1 AND 5", name="ck_journal_entry_importance"),
    )

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    entry_date: Mapped[date] = mapped_column(Date, server_default=func.current_date(), nullable=False)
    category: Mapped[str] = mapped_column(String(24), nullable=False)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    importance: Mapped[int] = mapped_column(SmallInteger, default=3, nullable=False)
    is_completed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(server_default=func.now(), nullable=False)

    chunks: Mapped[list["EntryChunk"]] = relationship(
        back_populates="entry", cascade="all, delete-orphan"
    )


class ChronicleSummary(Base):
    __tablename__ = "chronicle_summaries"
    __table_args__ = (
        CheckConstraint(
            "category IN ('diary', 'todo', 'learning', 'scripture', 'people', 'observation')",
            name="ck_chronicle_summary_category",
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    category: Mapped[str] = mapped_column(String(24), unique=True, nullable=False)
    title: Mapped[str] = mapped_column(String(240), nullable=False)
    synthesized_notes: Mapped[str] = mapped_column(Text, nullable=False)
    total_entries: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    average_importance: Mapped[float] = mapped_column(Numeric(3, 1), default=0.0, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        server_default=func.now(), onupdate=func.now(), nullable=False
    )


class EntryChunk(Base):
    __tablename__ = "entry_chunks"
    __table_args__ = (UniqueConstraint("entry_id", "chunk_index", name="uq_entry_chunk_index"),)

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    entry_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("journal_entries.id", ondelete="CASCADE"), nullable=False
    )
    chunk_index: Mapped[int] = mapped_column(Integer, nullable=False)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    embedding: Mapped[list[float] | None] = mapped_column(Vector(settings.embedding_dim), nullable=True)
    created_at: Mapped[datetime] = mapped_column(server_default=func.now(), nullable=False)

    entry: Mapped[JournalEntry] = relationship(back_populates="chunks")
