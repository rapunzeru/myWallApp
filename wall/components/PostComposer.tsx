"use client";

import React, { useState } from "react";
import { MAX_POST_LENGTH } from "@/lib/types";

interface PostComposerProps {
  onShare: (body: string) => Promise<boolean>;
  submitError: string | null;
  onClearError: () => void;
}

export function PostComposer({
  onShare,
  submitError,
  onClearError,
}: PostComposerProps) {
  const [body, setBody] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const trimmedLength = body.trim().length;
  const remaining = MAX_POST_LENGTH - body.length;
  const isEmpty = trimmedLength === 0;
  const isOverLimit = remaining < 0;
  const isShareDisabled = isEmpty || isOverLimit || isSubmitting;

  async function submitPost() {
    if (isShareDisabled) return;
    setIsSubmitting(true);
    try {
      const ok = await onShare(body);
      if (ok) {
        setBody("");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void submitPost();
  }

  function handleTextareaChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const nextValue = e.target.value.slice(0, MAX_POST_LENGTH);
    setBody(nextValue);
    if (submitError) {
      onClearError();
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      void submitPost();
    }
  }

  const counterColor =
    remaining <= 0
      ? "text-[#cc0000] font-bold"
      : remaining <= 25
        ? "text-[#b45309] font-bold"
        : "text-[#777777]";

  return (
    <form
      onSubmit={handleFormSubmit}
      className="border border-[#b4bbca] bg-[#eceff5] p-2.5"
      aria-label="Share a message on the Wall"
    >
      {/* Top Bar */}
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[12px] font-bold text-[#333333]">
          <svg
            viewBox="0 0 16 16"
            className="h-3.5 w-3.5 text-[#3b5998]"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M2 2.5A1.5 1.5 0 0 1 3.5 1h9A1.5 1.5 0 0 1 14 2.5v7A1.5 1.5 0 0 1 12.5 11H6.7L3.5 14v-3H3.5A1.5 1.5 0 0 1 2 9.5v-7z" />
          </svg>
          <span>Share:</span>
        </div>

        <span className="text-[11px] text-[#666666]">
          What&apos;s on your mind?
        </span>
      </div>

      {/* Text Input Component (280 char limit) */}
      <div className="bg-white">
        <textarea
          value={body}
          onChange={handleTextareaChange}
          onKeyDown={handleKeyDown}
          maxLength={MAX_POST_LENGTH}
          rows={3}
          placeholder="Write something..."
          aria-label="Wall message input"
          className="block w-full resize-y border border-[#bdc7d8] bg-white p-2 text-[13px] leading-[1.38] text-[#333333] placeholder-[#89919c] focus:border-[#3b5998] focus:outline-none"
        />
      </div>

      {/* Error Banner */}
      {submitError && (
        <div
          role="alert"
          className="mt-2 border border-[#dd3c10] bg-[#ffebe8] px-2.5 py-1.5 text-[11px] text-[#333333]"
        >
          {submitError}
        </div>
      )}

      {/* Bottom Action Bar: Char Counter + Share Button */}
      <div className="mt-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 text-[11px]">
          <span className={counterColor} aria-live="polite">
            {remaining} {remaining === 1 ? "character" : "characters"} remaining
          </span>
          <span className="hidden sm:inline text-[#888888]">
            Ctrl+Enter to share
          </span>
        </div>

        <button
          type="submit"
          disabled={isShareDisabled}
          className="fb-share-btn"
        >
          {isSubmitting ? "Sharing..." : "Share"}
        </button>
      </div>
    </form>
  );
}
