export const MAX_POST_LENGTH = 280;

export interface WallPost {
  id: string;
  user_id: string | null;
  body: string;
  created_at: string;
}

export interface DatabasePostRow {
  id: string | number;
  user_id?: string | null;
  body?: string | null;
  content?: string | null;
  created_at?: string | null;
}

export type RealtimeStatus =
  | "connecting"
  | "subscribed"
  | "error"
  | "closed";

export function normalizePostRow(row: DatabasePostRow): WallPost {
  const rawBody = row.body ?? row.content ?? "";
  const createdAt = row.created_at ?? new Date().toISOString();

  return {
    id: String(row.id),
    user_id: row.user_id ? String(row.user_id) : null,
    body: String(rawBody),
    created_at: createdAt,
  };
}

export function formatPostAuthor(
  postUserId: string | null,
  currentUserId: string | null
): string {
  if (!postUserId) {
    return "Wall Guest";
  }
  if (currentUserId && postUserId === currentUserId) {
    return "You";
  }
  const shortTag = postUserId.replace(/-/g, "").slice(0, 4).toUpperCase();
  return `Friend #${shortTag}`;
}
