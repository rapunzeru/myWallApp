# 2008-Style Facebook Wall

A full-stack, real-time 2008-style Facebook Wall built with **Next.js (App Router)**, **React 19**, **Tailwind CSS**, and **Supabase** (PostgreSQL + Realtime).

## Features

- **280-Character Message Composer**: Classic `#eceff5` Share box with live remaining character counter and `Ctrl+Enter` / `Cmd+Enter` shortcut.
- **Disabled Share Button**: Automatically disabled when the message is empty/whitespace-only, exceeds 280 characters, or is submitting.
- **Newest-First Live Feed**: Displays all wall posts ordered newest first with classic 2008 Facebook styling and relative timestamps.
- **Real-Time Updates**: Subscribes to `public.posts` via Supabase Realtime (`postgres_changes`) so new posts appear immediately across tabs without refreshing, highlighted with a classic yellow fade.
- **Full-Stack API Validation**: `GET /api/posts` and `POST /api/posts` validate content length and connect cleanly to Supabase.

## Setup

1. Ensure `wall/.env.local` contains your Supabase credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
   ```

2. Run the SQL in `wall/supabase/schema.sql` inside your Supabase project's **SQL Editor** to configure the `public.posts` table, `anon` grants, Row Level Security policies, and Realtime publication.

3. Install dependencies and start the development server:
   ```bash
   npm install
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in two browser tabs to test real-time posting.
