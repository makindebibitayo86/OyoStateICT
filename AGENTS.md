# Instructions for AI agents and contributors

1. Read `README.md` before changing anything. It describes the structure, the rules and what is already decided.
2. **Update `README.md` in the same change as every code change**: the matching section, plus one line in "Change log". Do not leave it stale.
3. Rules that must not be weakened without the owner asking: one registration per officer (database enforced), no skipping ahead between form tabs, saved drafts keep attached files, the "Before you start" page stays removed. Expected retirement date calculates itself from date of birth and first appointment: do not change its field or year range.
4. Database changes go in `supabase/migrations/` and are described in the README.
5. When delivering changes, send only the changed files.
6. Bump the `?v=` number in the HTML when a CSS or JS file changes.
7. Table columns match the form, in the same change. Removing a field: drop its column (check for stored data first) and remove it from the database functions. Adding or restoring a field: add the column with a migration and add it to `submit_record_core`. Never create columns from submitted data.
