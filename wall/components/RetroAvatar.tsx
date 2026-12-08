import React from "react";

interface RetroAvatarProps {
  name: string;
  size?: number;
  className?: string;
}

const AVATAR_PALETTES = [
  { bg: "#d8dfea", silhouette: "#8a9bc2" },
  { bg: "#dfe6d8", silhouette: "#8fa67e" },
  { bg: "#eae0d8", silhouette: "#b59680" },
  { bg: "#e2d8ea", silhouette: "#9c84b3" },
  { bg: "#d8e7ea", silhouette: "#7ca3ad" },
];

function getPaletteIndex(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % AVATAR_PALETTES.length;
}

export function RetroAvatar({
  name,
  size = 50,
  className = "",
}: RetroAvatarProps) {
  const palette = AVATAR_PALETTES[getPaletteIndex(name)];

  return (
    <div
      className={`shrink-0 overflow-hidden border border-[#cccccc] select-none ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: palette.bg,
      }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 100 100"
        width={size}
        height={size}
        className="block h-full w-full"
      >
        <rect width="100" height="100" fill={palette.bg} />
        <circle cx="50" cy="36" r="19" fill={palette.silhouette} />
        <path
          d="M16 96 C16 69, 32 58, 50 58 C68 58, 84 69, 84 96 Z"
          fill={palette.silhouette}
        />
      </svg>
    </div>
  );
}
