import type {
  ChronicleSummary,
  ImportanceRating,
  JournalCategory,
  JournalEntry,
} from "../domain/journalEntry.js";

const API_BASE =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ??
  "http://127.0.0.1:8000"\;

export interface CreateJournalEntryPayload {
  readonly entry_date: string;
  readonly category: JournalCategory;
  readonly title: string;
  readonly content: string;
  readonly importance: ImportanceRating;
  readonly is_completed: boolean;
}

export interface HybridSearchHit {
  readonly chunk_id: string;
  readonly entry_id: string;
  readonly entry_date: string;
  readonly category: JournalCategory;
  readonly title: string;
  readonly snippet: string;
  readonly lexical_score: number;
  readonly vector_score: number;
  readonly hybrid_score: number;
}

export async function fetchEntries(
  category?: JournalCategory
): Promise<JournalEntry[]> {
  const url = new URL(`${API_BASE}/entries`);
  if (category) {
    url.searchParams.set("category", category);
  }
  const response = await fetch(url.toString());
  if (!response.ok) {
    throw new Error(`Failed to fetch entries (${response.status})`);
  }
  return (await response.json()) as JournalEntry[];
}

export async function createJournalEntry(
  payload: CreateJournalEntryPayload
): Promise<JournalEntry> {
  const response = await fetch(`${API_BASE}/entries`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(`Failed to save entry (${response.status})`);
  }
  return (await response.json()) as JournalEntry;
}

export async function toggleEntryCompleted(
  entryId: string
): Promise<JournalEntry> {
  const response = await fetch(`${API_BASE}/entries/${entryId}/toggle`, {
    method: "PATCH",
  });
  if (!response.ok) {
    throw new Error(`Failed to toggle to-do (${response.status})`);
  }
  return (await response.json()) as JournalEntry;
}

export async function fetchChronicleSummary(
  category: JournalCategory
): Promise<ChronicleSummary> {
  const response = await fetch(`${API_BASE}/chronicles/${category}`);
  if (!response.ok) {
    throw new Error(`Failed to load chronicle summary (${response.status})`);
  }
  return (await response.json()) as ChronicleSummary;
}

export async function searchHybridChronicles(params: {
  readonly query: string;
  readonly category?: JournalCategory;
  readonly limit?: number;
}): Promise<HybridSearchHit[]> {
  const url = new URL(`${API_BASE}/search/hybrid`);
  url.searchParams.set("q", params.query);
  if (params.category) {
    url.searchParams.set("category", params.category);
  }
  if (params.limit !== undefined) {
    url.searchParams.set("limit", String(params.limit));
  }
  const response = await fetch(url.toString());
  if (!response.ok) {
    throw new Error(`Hybrid search failed (${response.status})`);
  }
  return (await response.json()) as HybridSearchHit[];
}
