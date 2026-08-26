# Shared Journals

Let two people (you and your mom) sign in with separate accounts and work on the same journal for your dog.

## How it works

- Every account automatically gets its own journal on first sign-in.
- The journal owner opens a new "Sharing" screen and invites someone by email, choosing **Editor** (can add/edit/delete entries) or **Viewer** (read and print reports only).
- The invited person signs up or signs in with that same email address; the invitation is accepted automatically and the shared journal appears alongside their own.
- A small journal selector in the header lets a member switch between "My journal" and any journal shared with them. Viewers see the same tabs but with all add/edit/delete controls hidden.
- The owner can change a member's role or remove them at any time; pending invitations can be revoked.

## Data changes

- `journals` — one per owner (owner id, name, e.g. "Bella's Journal").
- `journal_members` — links a user to a journal with role `owner` / `editor` / `viewer`.
- `journal_invites` — invited email, role, journal, status; consumed on sign-in when the email matches.
- `seizures` and `medications` gain a `journal_id`. Existing rows are backfilled to their current owner's new journal, so nothing is lost.

## Access rules

- Access is derived from `journal_members` through security-definer helper functions (`is_journal_member`, `journal_role`) to avoid recursive policy checks.
- Read: any member of the journal. Write/delete on entries: owner and editors only. Membership and invitation management: owner only.
- Roles live in `journal_members` (never on a profile row), and the client never decides permissions on its own — the database enforces them.

## Technical notes

- Migration adds the three tables with GRANTs, RLS, policies, `updated_at` triggers, the `journal_id` columns plus indexes, and backfill for existing data.
- Invitation acceptance runs in a security-definer function called after sign-in (matches `auth.email()` against pending invites), so no email delivery is required.
- New/changed frontend files: `src/hooks/useJournals.ts` (list journals, active journal, role), a `SharingPanel` component and `Sharing` tab, header journal switcher, and `useEpilepsyData` scoped to the active `journal_id` with role-gated mutations.
- The one-time localStorage migration is preserved and targets the user's own journal.
