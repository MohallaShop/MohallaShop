# Migration & Rollback Guide

## Architecture Migration Principles
1. **Zero Database Data Loss:** All Supabase PostgreSQL data and SQLite offline database records are untouched. Migrations are preserved in `database/supabase/migrations/` and `supabase/migrations/`.
2. **Reversible Stages:** Every package and app is isolated in workspaces. Root imports remain functional via path aliases and backwards-compatible adapters.
3. **Rollback Strategy:**
   - If any deployment issue occurs on a specific frontend, the root single-app bundle continues to serve all routes via `src/App.tsx` and `vercel.json`.
   - Git rollback commit can instantly restore the previous single-directory structure if necessary.
