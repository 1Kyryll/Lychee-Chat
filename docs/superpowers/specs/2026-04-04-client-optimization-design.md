# Client-Side Optimization Design

**Date:** 2026-04-04  
**Branch:** optimization/client  
**Goal:** Eliminate React Query entirely, replace all client-side fetch mutations with Server Actions, reduce client JS bundle and remove unnecessary client rendering.

---

## Problem

The client side is slow due to:
1. Login and Signup pages are fully `"use client"` just to wrap a `fetch` in a React Query mutation.
2. `useGetContacts` re-hydrates an already-SSR'd contacts list into React Query client state for no benefit.
3. `useContact` / `useDeleteContact` are React Query mutations for infrequent actions (add/delete contact) that don't need client-side cache management.
4. `useLogout` is a React Query mutation wrapping a single `fetch`.
5. `useChat` is dead code — never called anywhere.
6. React Query is in the bundle purely for the above, adding unnecessary client JS weight.

---

## Architecture

### Server Actions

**`apps/web/features/auth/actions/auth.actions.ts`** (`"use server"`)
- `loginAction(prevState, formData)` — connects to DB, calls `login()` service, sets `token` cookie, calls `redirect("/chat")`. Returns `{ error: string }` on failure.
- `signupAction(prevState, formData)` — same pattern calling `signup()` service.
- `logoutAction()` — clears `token` cookie, calls `redirect("/login")`.

**`apps/web/features/contact/actions/contact.actions.ts`** (`"use server"`)
- `addContactAction(prevState, formData)` — reads token from cookies, resolves `ownerId`, calls `addContact()`, calls `revalidatePath("/chat")`. Returns `{ error: string }` on failure.
- `deleteContactAction(formData)` — reads token from cookies, resolves `ownerId`, calls `deleteContact()`, calls `revalidatePath("/chat")`.

### New Client Components (form state only)

**`apps/web/app/login/LoginForm.tsx`** (`"use client"`)  
Owns error display state only. Uses `useActionState(loginAction, null)` to capture `{ error }` returned by the action. Redirect on success is handled server-side inside the action.

**`apps/web/app/signup/SignupForm.tsx`** (`"use client"`)  
Same pattern as `LoginForm`. Preserves the client-side email validation via `validator`.

### Modified Components

**`apps/web/app/login/page.tsx`** — Remove `"use client"`, become a Server Component that renders `<LoginForm />`.

**`apps/web/app/signup/page.tsx`** — Same as login page.

**`apps/web/app/layout.tsx`** — Remove `<ReactQueryProvider>`.

**`apps/web/components/ui/header.tsx`** — Replace `useLogout` with a `<form action={logoutAction}>` wrapping the logout button. No JS required for logout.

**`apps/web/components/AddContact.tsx`** — Replace `useContact` with an imperative call to `addContactAction`. Handle returned `{ error }` for display.

**`apps/web/components/ContactsList.tsx`** — Remove `useGetContacts` (use `contacts` prop directly). Replace `useDeleteContact` with an imperative call to `deleteContactAction`. Still `"use client"` for socket interaction.

**`apps/web/app/chat/page.tsx`** — Rename prop `initialContacts` → `contacts` passed to `<ContactsList />`.

---

## What Is Removed

### Deleted files
| File | Reason |
|------|--------|
| `features/auth/hooks/useLogin.ts` | Replaced by `loginAction` |
| `features/auth/hooks/useSignup.ts` | Replaced by `signupAction` |
| `features/auth/hooks/useLogout.ts` | Replaced by `logoutAction` |
| `features/contact/hooks/useContact.ts` | Replaced by `addContactAction` |
| `features/contact/hooks/useDeleteContact.ts` | Replaced by `deleteContactAction` |
| `features/contact/hooks/useGetContacts.ts` | Contacts come from SSR props, no client refetch needed |
| `features/chat/hooks/useChat.ts` | Dead code — never called |
| `app/react-query-client.tsx` | React Query removed |

### Package removal
- `@tanstack/react-query` removed from `apps/web/package.json`

---

## What Is Unchanged

- `/api/messages/[chatId]` route + fetch in `ChatArea` — messages load on socket event, cannot be a Server Action.
- `ChatContext`, `ChatArea` — real-time socket, must remain `"use client"`.
- Existing API routes (`/api/auth/*`, `/api/contact`, `/api/chat`) — kept but no longer called from the frontend after this change.

---

## Data Flow After Change

```
Login/Signup:
  User submits form
    → useActionState captures state
    → Server Action runs on server
    → Calls service directly (no fetch round-trip)
    → Sets cookie + redirect("/chat")
    → Or returns { error } displayed by client

Contact Add/Delete:
  User clicks add/delete
    → Client calls Server Action
    → Action calls service directly
    → revalidatePath("/chat") triggers re-SSR
    → contacts prop is fresh on next render

Logout:
  User clicks logout button (inside <form action={logoutAction}>)
    → Server Action clears cookie
    → redirect("/login")

Messages (unchanged):
  Socket emits "chat:joined"
    → ChatArea fetches /api/messages/[chatId]
    → Sets chatMessages state
```
