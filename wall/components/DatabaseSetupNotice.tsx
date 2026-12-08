"use client";

import React, { useState } from "react";

interface DatabaseSetupNoticeProps {
  errorMessage: string;
  errorCode: string;
  onRetry: () => void;
}

const SETUP_SQL = `-- Run this in your Supabase SQL Editor for your existing posts table:
grant usage on schema public to anon, authenticated;
grant select, insert on table public.posts to anon, authenticated;

alter table public.posts enable row level security;

drop policy if exists "Public read access for wall posts" on public.posts;
create policy "Public read access for wall posts"
  on public.posts for select to anon, authenticated using (true);

drop policy if exists "Public insert access for wall posts" on public.posts;
create policy "Public insert access for wall posts"
  on public.posts for insert to anon, authenticated
  with check (
    body is not null
    and char_length(btrim(body)) >= 1
    and char_length(body) <= 280
  );

do $$
begin
  alter publication supabase_realtime add table public.posts;
exception
  when duplicate_object then null;
end $$;`;

export function DatabaseSetupNotice({
  errorMessage,
  errorCode,
  onRetry,
}: DatabaseSetupNoticeProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(SETUP_SQL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  }

  return (
    <div className="mb-4 border border-[#e2c822] bg-[#fff9d7] p-3 text-[12px] text-[#333333]">
      <div className="font-bold text-[#333333]">
        Supabase Permissions &amp; Realtime Setup Required ({errorCode})
      </div>
      <p className="mt-1 text-[11px] leading-relaxed text-[#444444]">
        Your <code>public.posts</code> table exists, but Supabase returned:{" "}
        <span className="font-semibold">{errorMessage}</span>. Run this SQL in
        your Supabase <strong>SQL Editor</strong> (it keeps your exact{" "}
        <code>posts</code> columns untouched) and click{" "}
        <strong>Retry Connection</strong>:
      </p>

      <pre className="mt-2 max-h-[160px] overflow-auto border border-[#e6d57c] bg-white p-2 font-mono text-[10px] text-[#222222]">
        {SETUP_SQL}
      </pre>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button type="button" onClick={handleCopy} className="fb-gray-btn">
          {copied ? "Copied SQL!" : "Copy SQL Setup"}
        </button>
        <button type="button" onClick={onRetry} className="fb-share-btn">
          Retry Connection
        </button>
      </div>
    </div>
  );
}
