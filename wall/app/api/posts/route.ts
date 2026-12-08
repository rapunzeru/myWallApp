import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase";
import {
  MAX_POST_LENGTH,
  normalizePostRow,
  type DatabasePostRow,
} from "@/lib/types";

const SETUP_ERROR_CODES = new Set(["42501", "42P01", "PGRST205", "42703"]);
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function formatSupabaseError(error: {
  code?: string;
  message: string;
  hint?: string | null;
}) {
  const code = error.code ?? "UNKNOWN";
  const needsDatabaseSetup = SETUP_ERROR_CODES.has(code);

  return {
    error: error.message,
    code,
    hint: error.hint ?? null,
    needsDatabaseSetup,
  };
}

export async function GET() {
  try {
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
      .from("posts")
      .select("id, user_id, body, created_at")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      const payload = formatSupabaseError(error);
      const status = payload.needsDatabaseSetup ? 503 : 500;
      return NextResponse.json(payload, { status });
    }

    const posts = ((data ?? []) as DatabasePostRow[]).map(normalizePostRow);
    return NextResponse.json({ posts }, { status: 200 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load wall posts.";
    return NextResponse.json(
      { error: message, code: "SERVER_ERROR", needsDatabaseSetup: false },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const reqBody = (await request.json().catch(() => null)) as {
      body?: unknown;
      content?: unknown;
      user_id?: unknown;
    } | null;

    const rawText =
      typeof reqBody?.body === "string"
        ? reqBody.body
        : typeof reqBody?.content === "string"
          ? reqBody.content
          : null;

    if (rawText === null) {
      return NextResponse.json(
        { error: "Message body is required.", code: "INVALID_INPUT" },
        { status: 400 }
      );
    }

    const normalizedBody = rawText.replace(/\r\n/g, "\n");
    const trimmedBody = normalizedBody.trim();

    if (trimmedBody.length === 0) {
      return NextResponse.json(
        { error: "Post cannot be empty.", code: "EMPTY_CONTENT" },
        { status: 400 }
      );
    }

    if (normalizedBody.length > MAX_POST_LENGTH) {
      return NextResponse.json(
        {
          error: `Post cannot exceed ${MAX_POST_LENGTH} characters.`,
          code: "CONTENT_TOO_LONG",
        },
        { status: 400 }
      );
    }

    const validUserId =
      typeof reqBody?.user_id === "string" && UUID_REGEX.test(reqBody.user_id)
        ? reqBody.user_id
        : null;

    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
      .from("posts")
      .insert({
        body: normalizedBody,
        user_id: validUserId,
      })
      .select("id, user_id, body, created_at")
      .single();

    if (error) {
      const payload = formatSupabaseError(error);
      const status = payload.needsDatabaseSetup ? 503 : 500;
      return NextResponse.json(payload, { status });
    }

    const post = normalizePostRow(data as DatabasePostRow);
    return NextResponse.json({ post }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to publish post.";
    return NextResponse.json(
      { error: message, code: "SERVER_ERROR", needsDatabaseSetup: false },
      { status: 500 }
    );
  }
}
