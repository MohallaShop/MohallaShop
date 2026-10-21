# Supabase Data API Permissions & Migration Security Rules

As of October 30, 2026, new tables created in Supabase's `public` schema no longer automatically receive Data API access privileges for `anon` or `authenticated` roles. Every migration that introduces or alters tables must adhere to these permanent database permission rules.

## Mandatory Data API Privilege Rules

1. **Role Access Determination:**
   - Before creating or recreating a public table, determine which application roles genuinely require access (`anon`, `authenticated`, `service_role`).

2. **Explicit Privilege Definitions in Migrations:**
   - Explicitly define required PostgreSQL privileges (`GRANT`) in the exact same migration that creates or recreates the table.
   - Do not rely on PostgreSQL default privileges or assume Supabase will auto-grant access.

3. **Independent Operation Review:**
   - Review `SELECT`, `INSERT`, `UPDATE`, and `DELETE` independently for every table and role.
   - Example: A public catalog needs `GRANT SELECT` for `anon`, but never `INSERT`, `UPDATE`, or `DELETE`.

4. **Principle of Least Privilege:**
   - Grant only the minimum privileges needed by each role to perform its designated function.
   - Unused operations must remain ungranted.

5. **Strict Anonymous Access Control:**
   - Do not automatically grant anonymous (`anon`) users access to every table.
   - Restrict `anon` strictly to public-facing catalog reads (`shops`, `products`, `delivery_zones`) and guest checkout flows (`cart_items`, `order_tracking`).

6. **Service Role Security Boundaries:**
   - Do not assume `service_role` bypasses every possible permission check (e.g., table-level grants, constraints, triggers, and foreign keys still apply).
   - Never expose `service_role` keys or other credentials to client/frontend code.

7. **Row Level Security (RLS) Preservation:**
   - Always enable and preserve Row Level Security on all public tables: `ALTER TABLE public.<table_name> ENABLE ROW LEVEL SECURITY;`.
   - Verify that RLS policies remain correctly configured. Remember that PostgreSQL evaluates table `GRANT` first; without a table grant, PostgREST rejects the request before RLS is even evaluated.

8. **No RLS Disabling:**
   - Never disable RLS as a shortcut to resolve permission errors. Fix the underlying `GRANT` or RLS policy.

9. **No Blind Blanket Grants:**
   - Never blindly apply broad `GRANT ALL ON ALL TABLES` to `anon` or `authenticated`.

10. **Migration Replay & Fresh Initialization:**
    - Ensure migration replay (`supabase db reset`) and fresh database initialization produce the exact intended permissions on all tables, sequences, and functions.

11. **Inspection Before Modification:**
    - When modifying an existing table, inspect its existing grants and policies before proposing changes.

12. **Mandatory Post-Change Testing:**
    - Run appropriate database and application tests (e.g., `scripts/test_runtime_audit.mjs`, `scripts/audit-test-suite.mjs`) after database changes.

13. **Credential & Secret Protection:**
    - Never commit or expose service-role keys, database passwords, or JWT secrets in repository code or client bundles.
