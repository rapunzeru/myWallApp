"use client";

import React from "react";
import type { RealtimeStatus } from "@/lib/types";

interface FacebookHeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  realtimeStatus: RealtimeStatus;
  activeTab: "wall" | "info";
  onSelectTab: (tab: "wall" | "info") => void;
}

export function FacebookHeader({
  searchQuery,
  onSearchChange,
  realtimeStatus,
  activeTab,
  onSelectTab,
}: FacebookHeaderProps) {
  const statusLabel =
    realtimeStatus === "subscribed"
      ? "Live"
      : realtimeStatus === "connecting"
        ? "Connecting..."
        : "Offline";

  const statusDotColor =
    realtimeStatus === "subscribed"
      ? "bg-[#65d44a]"
      : realtimeStatus === "connecting"
        ? "bg-[#f5c242]"
        : "bg-[#e5534b]";

  return (
    <header className="w-full bg-[#3b5998] border-b border-[#1d4088] text-white">
      <div className="mx-auto flex max-w-[980px] flex-wrap items-center justify-between gap-2 px-3 py-1.5 sm:px-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => onSelectTab("wall")}
            className="cursor-pointer bg-transparent border-0 p-0 text-[22px] font-bold tracking-[-0.04em] leading-none text-white hover:opacity-95"
            aria-label="facebook home"
          >
            facebook
          </button>

          <nav className="flex items-center gap-0.5 text-[11px] font-bold" aria-label="Primary">
            <button
              type="button"
              onClick={() => onSelectTab("wall")}
              className={`cursor-pointer px-2.5 py-1.5 transition-colors ${
                activeTab === "wall"
                  ? "bg-[#4b67a1] text-white"
                  : "text-[#d8dfea] hover:bg-[#4b67a1] hover:text-white"
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => onSelectTab("wall")}
              className="cursor-pointer px-2.5 py-1.5 text-[#d8dfea] hover:bg-[#4b67a1] hover:text-white"
            >
              Profile
            </button>
            <button
              type="button"
              onClick={() => onSelectTab("info")}
              className={`cursor-pointer px-2.5 py-1.5 transition-colors ${
                activeTab === "info"
                  ? "bg-[#4b67a1] text-white"
                  : "text-[#d8dfea] hover:bg-[#4b67a1] hover:text-white"
              }`}
            >
              Info
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex items-center">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search Wall..."
              aria-label="Search wall posts"
              className="h-[23px] w-[150px] sm:w-[190px] border border-[#1d4088] bg-white px-2 pr-6 text-[11px] text-[#333333] placeholder-[#808080] focus:outline-none"
            />
            <svg
              viewBox="0 0 16 16"
              className="pointer-events-none absolute right-1.5 h-3.5 w-3.5 text-[#777777]"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <circle cx="7" cy="7" r="4.5" />
              <path d="M10.5 10.5L14 14" strokeLinecap="round" />
            </svg>
          </div>

          <div
            className="hidden sm:flex items-center gap-1.5 rounded-[2px] bg-[#2f477a] px-2 py-0.5 text-[11px] text-[#e5eaf4]"
            title={`Realtime status: ${statusLabel}`}
          >
            <span className={`inline-block h-2 w-2 rounded-full ${statusDotColor}`} />
            <span>{statusLabel}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
