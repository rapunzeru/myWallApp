"use client";

import React from "react";
import { RetroAvatar } from "./RetroAvatar";
import type { RealtimeStatus } from "@/lib/types";

interface ProfileSidebarProps {
  currentUserId: string | null;
  postCount: number;
  realtimeStatus: RealtimeStatus;
  onSelectTab: (tab: "wall" | "info") => void;
}

const RETRO_FRIENDS = [
  "Mark Z.",
  "Eduardo S.",
  "Dustin M.",
  "Chris H.",
  "Andrew M.",
  "Sean P.",
];

export function ProfileSidebar({
  currentUserId,
  postCount,
  realtimeStatus,
  onSelectTab,
}: ProfileSidebarProps) {
  const shortSession = currentUserId
    ? `#${currentUserId.replace(/-/g, "").slice(0, 4).toUpperCase()}`
    : "Guest";

  return (
    <aside className="w-full md:w-[200px] shrink-0 space-y-4">
      {/* Classic 2008 Framed Profile Picture */}
      <div className="border border-[#cccccc] bg-white p-[3px] w-[140px] md:w-full">
        <RetroAvatar
          name="The Wall"
          size={192}
          className="!w-full !h-auto aspect-square border-0"
        />
      </div>

      {/* Classic Under-Photo Links */}
      <ul className="border-t border-[#d8dfea] text-[11px]">
        <li className="border-b border-[#d8dfea]">
          <button
            type="button"
            onClick={() => onSelectTab("wall")}
            className="w-full cursor-pointer px-1.5 py-1 text-left text-[#3b5998] hover:bg-[#3b5998] hover:text-white"
          >
            View Wall Posts ({postCount})
          </button>
        </li>
        <li className="border-b border-[#d8dfea]">
          <button
            type="button"
            onClick={() => onSelectTab("info")}
            className="w-full cursor-pointer px-1.5 py-1 text-left text-[#3b5998] hover:bg-[#3b5998] hover:text-white"
          >
            Wall Information
          </button>
        </li>
      </ul>

      {/* Information Box */}
      <section className="border-t border-[#94a3c4]">
        <div className="bg-[#eceff5] px-2 py-1 text-[11px] font-bold text-[#333333]">
          Information
        </div>
        <dl className="space-y-2 px-2 py-2 text-[11px]">
          <div>
            <dt className="text-[#808080]">Networks:</dt>
            <dd className="text-[#333333]">Global Wall</dd>
          </div>
          <div>
            <dt className="text-[#808080]">Session ID:</dt>
            <dd className="font-bold text-[#3b5998]">You ({shortSession})</dd>
          </div>
          <div>
            <dt className="text-[#808080]">Realtime Feed:</dt>
            <dd className="text-[#333333]">
              {realtimeStatus === "subscribed"
                ? "Active (Instant sync)"
                : realtimeStatus === "connecting"
                  ? "Connecting..."
                  : "Disconnected"}
            </dd>
          </div>
        </dl>
      </section>

      {/* Classic 3x2 Friends Box */}
      <section className="hidden md:block border-t border-[#94a3c4]">
        <div className="flex items-center justify-between bg-[#eceff5] px-2 py-1 text-[11px]">
          <span className="font-bold text-[#333333]">Friends</span>
          <span className="text-[#808080]">6 friends</span>
        </div>
        <div className="grid grid-cols-3 gap-2 px-1.5 py-2">
          {RETRO_FRIENDS.map((friend) => (
            <div key={friend} className="text-center">
              <RetroAvatar name={friend} size={50} className="mx-auto" />
              <div className="mt-1 truncate text-[10px] text-[#3b5998]">
                {friend}
              </div>
            </div>
          ))}
        </div>
      </section>
    </aside>
  );
}
