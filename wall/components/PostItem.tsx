"use client";

import React from "react";
import { RetroAvatar } from "./RetroAvatar";
import { formatFacebookTime } from "@/lib/formatTime";
import { formatPostAuthor, type WallPost } from "@/lib/types";

interface PostItemProps {
  post: WallPost;
  currentUserId: string | null;
  nowMs: number | null;
  isNew?: boolean;
}

export function PostItem({
  post,
  currentUserId,
  nowMs,
  isNew = false,
}: PostItemProps) {
  const authorLabel = formatPostAuthor(post.user_id, currentUserId);
  const avatarSeed = post.user_id ?? "Wall Guest";
  const fullDateLabel = Number.isNaN(new Date(post.created_at).getTime())
    ? ""
    : new Date(post.created_at).toLocaleString();

  return (
    <article
      className={`flex items-start gap-3 border-b border-[#e9e9e9] px-1.5 py-3 ${
        isNew ? "fb-new-post-highlight" : ""
      }`}
    >
      <RetroAvatar name={avatarSeed} size={50} />

      <div className="min-w-0 flex-1">
        <div className="text-[13px] leading-[1.35]">
          <span className="font-bold text-[#3b5998]">{authorLabel}</span>
        </div>

        <p className="mt-0.5 whitespace-pre-wrap break-words text-[13px] leading-[1.4] text-[#333333]">
          {post.body}
        </p>

        <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[#808080]">
          {/* Classic 2008 mini Wall post icon */}
          <svg
            viewBox="0 0 12 12"
            className="h-3 w-3 text-[#99a9c9]"
            fill="currentColor"
            aria-hidden="true"
          >
            <rect x="1" y="2" width="10" height="8" rx="1" />
            <rect x="2.5" y="4" width="7" height="1.2" fill="#ffffff" />
            <rect x="2.5" y="6.2" width="5" height="1.2" fill="#ffffff" />
          </svg>
          <time dateTime={post.created_at} title={fullDateLabel}>
            {formatFacebookTime(post.created_at, nowMs)}
          </time>
        </div>
      </div>
    </article>
  );
}
