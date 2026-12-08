"use client";

import React from "react";
import { PostItem } from "./PostItem";
import type { WallPost } from "@/lib/types";

interface PostsFeedProps {
  posts: WallPost[];
  currentUserId: string | null;
  isLoading: boolean;
  nowMs: number | null;
  newPostIds: Set<string>;
  searchQuery: string;
  onClearSearch: () => void;
}

export function PostsFeed({
  posts,
  currentUserId,
  isLoading,
  nowMs,
  newPostIds,
  searchQuery,
  onClearSearch,
}: PostsFeedProps) {
  const hasSearch = searchQuery.trim().length > 0;

  return (
    <section className="mt-4" aria-label="Wall Posts Feed">
      {/* Classic 2008 Section Header Bar */}
      <div className="flex items-center justify-between border-t border-[#94a3c4] bg-[#eceff5] px-2.5 py-1.5 text-[12px]">
        <div className="flex items-center gap-2">
          <h2 className="font-bold text-[#333333]">Wall Posts</h2>
          <span className="text-[11px] text-[#666666]">
            ({posts.length} {posts.length === 1 ? "post" : "posts"})
          </span>
        </div>

        {hasSearch ? (
          <button
            type="button"
            onClick={onClearSearch}
            className="cursor-pointer text-[11px] text-[#3b5998] hover:underline"
          >
            Clear filter &ldquo;{searchQuery.trim()}&rdquo;
          </button>
        ) : (
          <span className="text-[11px] text-[#666666]">Newest first</span>
        )}
      </div>

      {/* Feed Body */}
      {isLoading ? (
        <div className="space-y-3 py-4">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="flex items-start gap-3 border-b border-[#e9e9e9] pb-3 animate-pulse"
            >
              <div className="h-[50px] w-[50px] shrink-0 bg-[#eceff5] border border-[#d8dfea]" />
              <div className="flex-1 space-y-2 pt-0.5">
                <div className="h-3 w-28 bg-[#d8dfea]" />
                <div className="h-3 w-full bg-[#f2f2f2]" />
                <div className="h-2.5 w-24 bg-[#f2f2f2]" />
              </div>
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="border-b border-[#e9e9e9] bg-[#f9f9f9] px-4 py-8 text-center text-[12px] text-[#666666]">
          {hasSearch ? (
            <>
              No wall posts match &ldquo;{searchQuery.trim()}&rdquo;.{" "}
              <button
                type="button"
                onClick={onClearSearch}
                className="cursor-pointer font-bold text-[#3b5998] hover:underline"
              >
                Show all posts
              </button>
            </>
          ) : (
            "No wall posts yet. Write a message above and click Share to be the first!"
          )}
        </div>
      ) : (
        <div>
          {posts.map((post) => (
            <PostItem
              key={post.id}
              post={post}
              currentUserId={currentUserId}
              nowMs={nowMs}
              isNew={newPostIds.has(post.id)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
