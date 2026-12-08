"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import {
  formatPostAuthor,
  normalizePostRow,
  type DatabasePostRow,
  type RealtimeStatus,
  type WallPost,
} from "@/lib/types";
import { FacebookHeader } from "./FacebookHeader";
import { ProfileSidebar } from "./ProfileSidebar";
import { PostComposer } from "./PostComposer";
import { PostsFeed } from "./PostsFeed";
import { DatabaseSetupNotice } from "./DatabaseSetupNotice";

const USER_ID_STORAGE_KEY = "fb2008_wall_user_id";
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function subscribeUserId(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getOrCreateUserId(): string | null {
  try {
    const existing = window.localStorage.getItem(USER_ID_STORAGE_KEY);
    if (existing && UUID_REGEX.test(existing)) {
      return existing;
    }
    const generated = crypto.randomUUID();
    window.localStorage.setItem(USER_ID_STORAGE_KEY, generated);
    return generated;
  } catch {
    return null;
  }
}

function sortNewestFirst(posts: WallPost[]): WallPost[] {
  return [...posts].sort((a, b) => {
    const timeDiff =
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    if (timeDiff !== 0) return timeDiff;
    return b.id.localeCompare(a.id);
  });
}

export function WallApp() {
  const [posts, setPosts] = useState<WallPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [realtimeStatus, setRealtimeStatus] =
    useState<RealtimeStatus>("connecting");
  const [setupError, setSetupError] = useState<{
    message: string;
    code: string;
  } | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"wall" | "info">("wall");
  const [newPostIds, setNewPostIds] = useState<Set<string>>(() => new Set());
  const [nowMs, setNowMs] = useState<number | null>(null);

  const currentUserId = useSyncExternalStore(
    subscribeUserId,
    getOrCreateUserId,
    () => null
  );

  const markPostAsNew = useCallback((postId: string) => {
    setNewPostIds((prev) => {
      const next = new Set(prev);
      next.add(postId);
      return next;
    });

    window.setTimeout(() => {
      setNewPostIds((prev) => {
        if (!prev.has(postId)) return prev;
        const next = new Set(prev);
        next.delete(postId);
        return next;
      });
    }, 3000);
  }, []);

  const upsertPost = useCallback(
    (incoming: WallPost, highlightAsNew: boolean) => {
      let insertedNew = false;
      setPosts((prev) => {
        const existingIdx = prev.findIndex((p) => p.id === incoming.id);
        if (existingIdx !== -1) {
          const updated = [...prev];
          updated[existingIdx] = incoming;
          return sortNewestFirst(updated);
        }
        insertedNew = true;
        return sortNewestFirst([incoming, ...prev]);
      });

      if (highlightAsNew && insertedNew) {
        markPostAsNew(incoming.id);
      }
    },
    [markPostAsNew]
  );

  const fetchPostsFromApi = useCallback(async (signal?: AbortSignal) => {
    try {
      const response = await fetch("/api/posts", {
        method: "GET",
        cache: "no-store",
        signal,
      });
      const data = (await response.json()) as {
        posts?: WallPost[];
        error?: string;
        code?: string;
        needsDatabaseSetup?: boolean;
      };

      if (signal?.aborted) return;

      if (!response.ok) {
        if (data.needsDatabaseSetup) {
          setSetupError({
            message: data.error ?? "Permission denied for table posts",
            code: data.code ?? "42501",
          });
        } else {
          setSubmitError(data.error ?? "Failed to load wall posts.");
        }
        return;
      }

      setSetupError(null);
      setPosts(sortNewestFirst(data.posts ?? []));
      setNowMs(Date.now());
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setSubmitError("Network error while loading wall posts.");
    } finally {
      if (!signal?.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  // Initial load
  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/posts", {
      method: "GET",
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const data = (await response.json()) as {
          posts?: WallPost[];
          error?: string;
          code?: string;
          needsDatabaseSetup?: boolean;
        };

        if (controller.signal.aborted) return;

        if (!response.ok) {
          if (data.needsDatabaseSetup) {
            setSetupError({
              message: data.error ?? "Permission denied for table posts",
              code: data.code ?? "42501",
            });
          } else {
            setSubmitError(data.error ?? "Failed to load wall posts.");
          }
          setIsLoading(false);
          return;
        }

        setSetupError(null);
        setPosts(sortNewestFirst(data.posts ?? []));
        setNowMs(Date.now());
        setIsLoading(false);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setSubmitError("Network error while loading wall posts.");
        setIsLoading(false);
      });

    return () => controller.abort();
  }, []);

  const handleRetryLoad = useCallback(() => {
    setIsLoading(true);
    void fetchPostsFromApi();
  }, [fetchPostsFromApi]);

  // Keep relative 2008 timestamps fresh every 15 seconds
  useEffect(() => {
    const initialTimer = window.setTimeout(() => {
      setNowMs(Date.now());
    }, 0);
    const intervalId = window.setInterval(() => {
      setNowMs(Date.now());
    }, 15_000);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(intervalId);
    };
  }, []);

  // Real-time subscription to new/updated/deleted posts via Supabase Realtime
  useEffect(() => {
    let supabase;
    try {
      supabase = getSupabaseBrowserClient();
    } catch {
      queueMicrotask(() => setRealtimeStatus("error"));
      return;
    }

    const channel = supabase
      .channel("public-posts-wall")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "posts",
        },
        (payload) => {
          const row = payload.new as DatabasePostRow | undefined;
          if (!row || row.id === undefined || row.id === null) return;
          const normalized = normalizePostRow(row);
          upsertPost(normalized, true);
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "posts",
        },
        (payload) => {
          const row = payload.new as DatabasePostRow | undefined;
          if (!row || row.id === undefined || row.id === null) return;
          const normalized = normalizePostRow(row);
          upsertPost(normalized, false);
        }
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "posts",
        },
        (payload) => {
          const oldRow = payload.old as { id?: string | number } | undefined;
          if (!oldRow || oldRow.id === undefined || oldRow.id === null) return;
          const deletedId = String(oldRow.id);
          setPosts((prev) => prev.filter((p) => p.id !== deletedId));
        }
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          setRealtimeStatus("subscribed");
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          setRealtimeStatus("error");
        } else if (status === "CLOSED") {
          setRealtimeStatus("closed");
        }
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [upsertPost]);

  const handleShare = useCallback(
    async (body: string): Promise<boolean> => {
      setSubmitError(null);
      try {
        const response = await fetch("/api/posts", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            body,
            user_id: currentUserId,
          }),
        });

        const data = (await response.json()) as {
          post?: WallPost;
          error?: string;
          code?: string;
          needsDatabaseSetup?: boolean;
        };

        if (!response.ok || !data.post) {
          if (data.needsDatabaseSetup) {
            setSetupError({
              message: data.error ?? "Permission denied for table posts",
              code: data.code ?? "42501",
            });
          }
          setSubmitError(data.error ?? "Could not publish your post.");
          return false;
        }

        setSetupError(null);
        upsertPost(data.post, true);
        setNowMs(Date.now());
        return true;
      } catch {
        setSubmitError("Network error while sharing your post.");
        return false;
      }
    },
    [currentUserId, upsertPost]
  );

  const filteredPosts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return posts;
    return posts.filter((post) => {
      const author = formatPostAuthor(post.user_id, currentUserId).toLowerCase();
      return (
        post.body.toLowerCase().includes(query) || author.includes(query)
      );
    });
  }, [posts, searchQuery, currentUserId]);

  const latestPost = posts[0];

  return (
    <div className="min-h-screen bg-white text-[#333333]">
      <FacebookHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        realtimeStatus={realtimeStatus}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
      />

      <main className="mx-auto max-w-[980px] px-3 py-4 sm:px-4">
        <div className="flex flex-col gap-5 md:flex-row md:items-start">
          <ProfileSidebar
            currentUserId={currentUserId}
            postCount={posts.length}
            realtimeStatus={realtimeStatus}
            onSelectTab={setActiveTab}
          />

          <div className="min-w-0 flex-1">
            {/* Classic 2008 Profile Title & Status Snippet */}
            <div className="mb-3 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <h1 className="text-[20px] font-bold leading-tight text-[#333333]">
                The Wall
              </h1>
              {latestPost ? (
                <p className="text-[12px] text-[#555555] truncate max-w-full">
                  <span className="font-bold text-[#3b5998]">
                    {formatPostAuthor(latestPost.user_id, currentUserId)}
                  </span>{" "}
                  {latestPost.body}
                </p>
              ) : (
                <p className="text-[12px] text-[#808080]">
                  is waiting for someone to write on the Wall.
                </p>
              )}
            </div>

            {/* Classic 2008 Profile Tabs */}
            <div
              className="mb-4 flex items-end gap-1 border-b border-[#899bc1] pl-2"
              role="tablist"
              aria-label="Profile sections"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "wall"}
                onClick={() => setActiveTab("wall")}
                className={`cursor-pointer px-3 py-1.5 text-[12px] font-bold transition-colors ${
                  activeTab === "wall"
                    ? "-mb-[1px] border border-[#899bc1] border-b-white bg-white text-[#333333]"
                    : "border border-transparent bg-[#d8dfea] text-[#3b5998] hover:bg-[#c8d2e3]"
                }`}
              >
                Wall
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "info"}
                onClick={() => setActiveTab("info")}
                className={`cursor-pointer px-3 py-1.5 text-[12px] font-bold transition-colors ${
                  activeTab === "info"
                    ? "-mb-[1px] border border-[#899bc1] border-b-white bg-white text-[#333333]"
                    : "border border-transparent bg-[#d8dfea] text-[#3b5998] hover:bg-[#c8d2e3]"
                }`}
              >
                Info
              </button>
            </div>

            {setupError && (
              <DatabaseSetupNotice
                errorMessage={setupError.message}
                errorCode={setupError.code}
                onRetry={handleRetryLoad}
              />
            )}

            {activeTab === "wall" ? (
              <>
                <PostComposer
                  onShare={handleShare}
                  submitError={submitError}
                  onClearError={() => setSubmitError(null)}
                />

                <PostsFeed
                  posts={filteredPosts}
                  currentUserId={currentUserId}
                  isLoading={isLoading}
                  nowMs={nowMs}
                  newPostIds={newPostIds}
                  searchQuery={searchQuery}
                  onClearSearch={() => setSearchQuery("")}
                />
              </>
            ) : (
              <section className="border border-[#d8dfea] bg-[#f7f7f7] p-4 text-[12px] space-y-3">
                <h2 className="border-b border-[#d8dfea] pb-1.5 text-[13px] font-bold text-[#333333]">
                  About This 2008 Facebook Wall
                </h2>
                <dl className="grid grid-cols-1 gap-2 sm:grid-cols-[140px_1fr]">
                  <dt className="font-bold text-[#808080]">Message Limit:</dt>
                  <dd>280 characters per post</dd>

                  <dt className="font-bold text-[#808080]">Feed Ordering:</dt>
                  <dd>Newest posts first</dd>

                  <dt className="font-bold text-[#808080]">Table Schema:</dt>
                  <dd>
                    <code>posts (id, user_id, body, created_at)</code>
                  </dd>

                  <dt className="font-bold text-[#808080]">Live Sync:</dt>
                  <dd>
                    Supabase Realtime (<code>postgres_changes</code> on{" "}
                    <code>public.posts</code>) — open two browser tabs and
                    click Share to watch posts appear without refreshing.
                  </dd>

                  <dt className="font-bold text-[#808080]">Database Script:</dt>
                  <dd>
                    <code>wall/supabase/schema.sql</code>
                  </dd>
                </dl>
              </section>
            )}
          </div>
        </div>

        {/* Classic 2008 Minimal Footer */}
        <footer className="mt-10 border-t border-[#e2e2e2] pt-3 pb-6 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#808080]">
          <span>Facebook Wall (2008 Edition)</span>
          <span>Powered by Next.js, React &amp; Supabase Realtime</span>
        </footer>
      </main>
    </div>
  );
}
