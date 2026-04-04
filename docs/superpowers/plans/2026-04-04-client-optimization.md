# Client-Side Optimization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace all React Query mutations with Server Actions, remove React Query from the bundle, and eliminate unnecessary client rendering.

**Architecture:** Server Actions call services directly (no fetch round-trip), set/clear cookies server-side, and call `revalidatePath("/chat")` after contact mutations so the contacts list re-SSRs automatically. Login/Signup pages become Server Components that render thin client form wrappers which use `useActionState` to capture and display errors.

**Tech Stack:** Next.js 16 Server Actions (`"use server"`), React `useActionState`, `cookies()` from `next/headers`, `revalidatePath` from `next/cache`, existing service layer unchanged.

> **Note:** This repo has no test scripts configured. TDD steps are replaced with browser verification steps.

---

## File Map

**Created:**
- `apps/web/features/auth/actions/auth.actions.ts` — `loginAction`, `signupAction`, `logoutAction`
- `apps/web/features/contact/actions/contact.actions.ts` — `addContactAction`, `deleteContactAction`
- `apps/web/app/login/LoginForm.tsx` — client form component using `useActionState(loginAction)`
- `apps/web/app/signup/SignupForm.tsx` — client form component using `useActionState(signupAction)`

**Modified:**
- `apps/web/app/login/page.tsx` — remove `"use client"`, render `<LoginForm />`
- `apps/web/app/signup/page.tsx` — remove `"use client"`, render `<SignupForm />`
- `apps/web/app/layout.tsx` — remove `<ReactQueryProvider>`
- `apps/web/components/ui/header.tsx` — replace `useLogout` with `<form action={logoutAction}>`
- `apps/web/components/AddContact.tsx` — replace `useContact` with `addContactAction`
- `apps/web/components/ContactsList.tsx` — remove `useGetContacts` + `useDeleteContact`, use props + `deleteContactAction`
- `apps/web/app/chat/page.tsx` — rename prop `initialContacts` → `contacts`

**Deleted:**
- `apps/web/features/auth/hooks/useLogin.ts`
- `apps/web/features/auth/hooks/useSignup.ts`
- `apps/web/features/auth/hooks/useLogout.ts`
- `apps/web/features/contact/hooks/useContact.ts`
- `apps/web/features/contact/hooks/useDeleteContact.ts`
- `apps/web/features/contact/hooks/useGetContacts.ts`
- `apps/web/features/chat/hooks/useChat.ts`
- `apps/web/app/react-query-client.tsx`

---

## Task 1: Auth Server Actions

**Files:**
- Create: `apps/web/features/auth/actions/auth.actions.ts`

- [ ] **Step 1: Create the auth actions file**

```ts
// apps/web/features/auth/actions/auth.actions.ts
"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connectToDb } from "@packages/db/mongoClient";
import { login, signup } from "@/features/auth/services/auth.service";

type ActionState = { error: string } | null;

export async function loginAction(
    prevState: ActionState,
    formData: FormData
): Promise<ActionState> {
    const username = formData.get("username") as string;
    const password = formData.get("password") as string;

    try {
        await connectToDb();
        const { token } = await login(username, password);

        (await cookies()).set("token", token, {
            httpOnly: true,
            secure: true,
            path: "/",
            maxAge: 7 * 24 * 60 * 60,
        });
    } catch (error) {
        return { error: (error as Error).message };
    }

    redirect("/chat");
}

export async function signupAction(
    prevState: ActionState,
    formData: FormData
): Promise<ActionState> {
    const username = formData.get("username") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
        await connectToDb();
        const { token } = await signup(username, email, password);

        (await cookies()).set("token", token, {
            httpOnly: true,
            secure: true,
            path: "/",
            maxAge: 7 * 24 * 60 * 60,
        });
    } catch (error) {
        return { error: (error as Error).message };
    }

    redirect("/chat");
}

export async function logoutAction(): Promise<void> {
    (await cookies()).set("token", "", {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        path: "/",
    });

    redirect("/login");
}
```

- [ ] **Step 2: Commit**

```bash
git add apps/web/features/auth/actions/auth.actions.ts
git commit -m "feat: add auth Server Actions (login, signup, logout)"
```

---

## Task 2: LoginForm client component + update login page

**Files:**
- Create: `apps/web/app/login/LoginForm.tsx`
- Modify: `apps/web/app/login/page.tsx`

- [ ] **Step 1: Create LoginForm.tsx**

Uses uncontrolled inputs (native `name` attributes feed into `FormData`). `useActionState` captures the returned `{ error }` and the `pending` boolean disables the button while the action runs.

```tsx
// apps/web/app/login/LoginForm.tsx
"use client";

import { useActionState } from "react";
import { loginAction } from "@/features/auth/actions/auth.actions";
import { Button } from "@/components/ui/button";
import Card from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginForm() {
    const [state, formAction, pending] = useActionState(loginAction, null);

    return (
        <div className="min-h-screen flex flex-col items-center justify-center">
            <form action={formAction}>
                <Card className="flex flex-col w-lg justify-center gap-6">
                    <h1 className="text-2xl text-center font-bold">Login Page</h1>
                    {state?.error && (
                        <p className="text-center text-md font-bold text-red-500">
                            {state.error}
                        </p>
                    )}
                    <div>
                        <Label size="lg" htmlFor="username">Username</Label>
                        <Input
                            id="username"
                            name="username"
                            className="mt-2"
                            placeholder="e.g. johndoe"
                        />
                    </div>
                    <div>
                        <Label size="lg" htmlFor="password">Password</Label>
                        <Input
                            id="password"
                            name="password"
                            className="mt-2"
                            placeholder="********"
                            type="password"
                        />
                    </div>
                    <Button variant="default" size="md" type="submit" disabled={pending}>
                        {pending ? "Logging in..." : "Login"}
                    </Button>
                </Card>
            </form>
        </div>
    );
}
```

- [ ] **Step 2: Update login page to be a Server Component**

Replace the entire file content:

```tsx
// apps/web/app/login/page.tsx
import LoginForm from "./LoginForm";

export default function Login() {
    return <LoginForm />;
}
```

- [ ] **Step 3: Verify login works**

Start the web app (`cd apps/web && npm run dev`), navigate to `/login`, submit with valid credentials → should redirect to `/chat`. Submit with wrong password → should show error in red.

- [ ] **Step 4: Commit**

```bash
git add apps/web/app/login/LoginForm.tsx apps/web/app/login/page.tsx
git commit -m "feat: replace useLogin hook with Server Action, login page is now SSR"
```

---

## Task 3: SignupForm client component + update signup page

**Files:**
- Create: `apps/web/app/signup/SignupForm.tsx`
- Modify: `apps/web/app/signup/page.tsx`

- [ ] **Step 1: Create SignupForm.tsx**

Preserves the client-side email format validation from the original (using `validator`). The email input has an `onChange` handler for this validation, but the actual submission goes through `formData.get("email")` in the Server Action.

```tsx
// apps/web/app/signup/SignupForm.tsx
"use client";

import { useActionState } from "react";
import { signupAction } from "@/features/auth/actions/auth.actions";
import { Button } from "@/components/ui/button";
import Card from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import * as React from "react";
import validator from "validator";

export default function SignupForm() {
    const [state, formAction, pending] = useActionState(signupAction, null);
    const [emailError, setEmailError] = React.useState("");

    return (
        <div className="min-h-screen flex flex-col items-center justify-center">
            <form action={formAction}>
                <Card className="flex flex-col w-lg justify-center gap-6">
                    <h1 className="text-2xl text-center font-bold">Signup Page</h1>
                    {state?.error && (
                        <p className="text-center text-md font-bold text-red-500">
                            {state.error}
                        </p>
                    )}
                    {emailError && (
                        <p className="text-center text-md font-bold text-red-500">
                            {emailError}
                        </p>
                    )}
                    <div>
                        <Label size="lg" htmlFor="username">Username</Label>
                        <Input
                            id="username"
                            name="username"
                            className="mt-2"
                            placeholder="e.g. johndoe"
                        />
                    </div>
                    <div>
                        <Label size="lg" htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            name="email"
                            className="mt-2"
                            placeholder="youremail@example.com"
                            onChange={(e) => {
                                if (e.target.value !== "" && !validator.isEmail(e.target.value)) {
                                    setEmailError("Please enter a valid email address.");
                                } else {
                                    setEmailError("");
                                }
                            }}
                        />
                    </div>
                    <div>
                        <Label size="lg" htmlFor="password">Password</Label>
                        <Input
                            id="password"
                            name="password"
                            className="mt-2"
                            placeholder="********"
                            type="password"
                        />
                    </div>
                    <Button variant="default" size="md" type="submit" disabled={pending}>
                        {pending ? "Signing up..." : "Sign Up"}
                    </Button>
                </Card>
            </form>
        </div>
    );
}
```

- [ ] **Step 2: Update signup page**

```tsx
// apps/web/app/signup/page.tsx
import SignupForm from "./SignupForm";

export default function Signup() {
    return <SignupForm />;
}
```

- [ ] **Step 3: Verify signup works**

Navigate to `/signup`, create a new user → should redirect to `/chat`. Try submitting with an existing username → should show server error.

- [ ] **Step 4: Commit**

```bash
git add apps/web/app/signup/SignupForm.tsx apps/web/app/signup/page.tsx
git commit -m "feat: replace useSignup hook with Server Action, signup page is now SSR"
```

---

## Task 4: Contact Server Actions

**Files:**
- Create: `apps/web/features/contact/actions/contact.actions.ts`

- [ ] **Step 1: Create the contact actions file**

Both actions read the auth token from cookies server-side, so `ownerId` never travels through the client.

```ts
// apps/web/features/contact/actions/contact.actions.ts
"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { connectToDb } from "@packages/db/mongoClient";
import { addContact, deleteContact } from "@/features/contact/services/contact.service";
import { getCurrentUserId } from "@/lib/jwt";

type ActionState = { error: string } | null;

export async function addContactAction(
    prevState: ActionState,
    formData: FormData
): Promise<ActionState> {
    const username = formData.get("username") as string;

    try {
        const token = (await cookies()).get("token")?.value;
        if (!token) return { error: "Unauthorized" };

        const ownerId = await getCurrentUserId(token);
        if (!ownerId) return { error: "Unauthorized" };

        await connectToDb();
        await addContact(username, ownerId);
        revalidatePath("/chat");
    } catch (error) {
        return { error: (error as Error).message };
    }

    return null;
}

export async function deleteContactAction(contactId: string): Promise<void> {
    const token = (await cookies()).get("token")?.value;
    if (!token) return;

    const ownerId = await getCurrentUserId(token);
    if (!ownerId) return;

    await connectToDb();
    await deleteContact(contactId, ownerId);
    revalidatePath("/chat");
}
```

- [ ] **Step 2: Commit**

```bash
git add apps/web/features/contact/actions/contact.actions.ts
git commit -m "feat: add contact Server Actions (add, delete)"
```

---

## Task 5: Update AddContact component

**Files:**
- Modify: `apps/web/components/AddContact.tsx`

- [ ] **Step 1: Replace useContact with addContactAction**

The dialog manages its own open/error state. We use `useActionState` with `addContactAction` to get the error back, and close the dialog on success (when `state` is `null` after a non-null previous state).

```tsx
// apps/web/components/AddContact.tsx
"use client";

import { UserPlus } from "lucide-react";
import { Button } from "./ui/button";
import {
    Dialog,
    DialogTrigger,
    DialogContent,
    DialogHeader,
    DialogTitle
} from "./ui/dialog";
import { Input } from "./ui/input";
import { addContactAction } from "@/features/contact/actions/contact.actions";
import * as React from "react";
import { useActionState } from "react";

export default function AddContact() {
    const [open, setOpen] = React.useState(false);
    const [state, formAction, pending] = useActionState(addContactAction, null);

    // Close dialog when action succeeds (state becomes null after a submission)
    const formRef = React.useRef<HTMLFormElement>(null);
    const prevPendingRef = React.useRef(false);

    React.useEffect(() => {
        if (prevPendingRef.current && !pending && !state?.error) {
            setOpen(false);
            formRef.current?.reset();
        }
        prevPendingRef.current = pending;
    }, [pending, state]);

    return (
        <Dialog open={open} onOpenChange={(next) => {
            setOpen(next);
        }}>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon">
                    <UserPlus size={16} />
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add Contact</DialogTitle>
                    {state?.error && (
                        <p className="text-red-500 font-bold text-center">{state.error}</p>
                    )}
                </DialogHeader>
                <form ref={formRef} action={formAction}>
                    <Input name="username" placeholder="Search user..." />
                    <Button
                        variant="default"
                        className="mt-4 w-full"
                        type="submit"
                        disabled={pending}
                    >
                        {pending ? "Adding..." : "Add Contact"}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
```

- [ ] **Step 2: Verify add contact works**

In the chat page, open the Add Contact dialog, type a valid username → dialog should close and the contact should appear in the sidebar. Type an invalid username → should show error.

- [ ] **Step 3: Commit**

```bash
git add apps/web/components/AddContact.tsx
git commit -m "feat: replace useContact hook with addContactAction Server Action"
```

---

## Task 6: Update ContactsList + chat page prop rename

**Files:**
- Modify: `apps/web/components/ContactsList.tsx`
- Modify: `apps/web/app/chat/page.tsx`

- [ ] **Step 1: Update ContactsList**

Remove `useGetContacts` and `useDeleteContact`. The component receives `contacts` directly as a prop (already SSR'd). Deleting calls `deleteContactAction` directly — `revalidatePath` will re-run the SSR and push fresh props. The local `setChatMessages([])` call on delete stays to clear the chat area client-side immediately.

```tsx
// apps/web/components/ContactsList.tsx
"use client";

import { Contact } from "@/lib/types";
import { Button } from "./ui/button";
import { useChatContext } from "@/features/chat/context/ChatContext";
import { User } from "@/lib/types";
import { Trash2 } from "lucide-react";
import { User as UserIcon } from "lucide-react";
import { deleteContactAction } from "@/features/contact/actions/contact.actions";

export default function ContactsList({ contacts, user }: { contacts: Contact[], user: User }) {
    const { socket, setChatMessages } = useChatContext();

    const handleContactClick = (contact: Contact) => {
        socket?.emit("chat:join", {
            members: [
                contact.user._id,
                user._id
            ]
        });
    };

    const handleContactDelete = async (contactId: string) => {
        setChatMessages([]);
        await deleteContactAction(contactId);
    };

    return (
        <div className="flex flex-col">
            {contacts?.map((contact: Contact) => (
                <div key={contact._id} className="flex justify-between items-center border-b px-2 border-border group">
                    <Button
                        variant="ghost"
                        size="md"
                        onClick={() => handleContactClick(contact)}
                        className="text-lg my-1 font-semibold"
                    >
                        <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center mr-2 text-foreground">
                            <UserIcon size={16} />
                        </div>
                        {contact.user.username}
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleContactDelete(contact._id)}
                    >
                        <Trash2 size={16} className="opacity-0 group-hover:opacity-100" />
                    </Button>
                </div>
            ))}
        </div>
    );
}
```

- [ ] **Step 2: Update the Contact type in lib/types (if needed)**

Check `apps/web/lib/types.ts` — if `Contact` is not already defined there (it was previously defined inline in `useGetContacts.ts`), add it:

```ts
// Add to apps/web/lib/types.ts if Contact is not already present:
export type Contact = {
    _id: string;
    user: {
        _id: string;
        username: string;
    };
};
```

- [ ] **Step 3: Update chat/page.tsx prop name**

Change `initialContacts` → `contacts` in the prop passed to `ContactsList`:

```tsx
// apps/web/app/chat/page.tsx
import { cookies } from "next/headers";
import { getCurrentUser } from "@/features/auth/services/auth.service";
import { connectToDb } from "@packages/db/mongoClient";
import { redirect } from "next/navigation";
import { Header } from "@/components/ui/header";
import { Sidebar, SidebarProvider, SidebarHeader, SidebarContent } from "@/components/ui/sidebar";
import ContactsList from "@/components/ContactsList";
import { getContacts } from "@/features/contact/services/contact.service";
import { Contact } from "@/lib/types";
import ChatArea from "@/components/ChatArea";
import { ChatProvider } from "@/features/chat/context/ChatContext";

export default async function Chat() {
    await connectToDb();

    const token = (await cookies()).get("token")?.value;

    if (!token) {
        redirect("/login");
    }

    const user = await getCurrentUser(token);

    if (!user) {
        redirect("/login");
    }

    const contacts = await getContacts(user._id) as Contact[];

    return (
        <div className="flex flex-col h-screen overflow-hidden">
            <Header />
            <div className="flex flex-1 overflow-hidden">
                <ChatProvider>
                    <SidebarProvider>
                        <Sidebar>
                            <SidebarHeader />
                            <SidebarContent>
                                <ContactsList
                                    contacts={contacts}
                                    user={user} />
                            </SidebarContent>
                        </Sidebar>
                    </SidebarProvider>
                    <ChatArea user={user} />
                </ChatProvider>
            </div>
        </div>
    );
}
```

- [ ] **Step 4: Verify contacts work**

Open chat page → contacts should load. Click a contact → chat should open. Delete a contact → list should refresh, chat area should clear.

- [ ] **Step 5: Commit**

```bash
git add apps/web/components/ContactsList.tsx apps/web/app/chat/page.tsx
git commit -m "feat: replace useGetContacts + useDeleteContact with SSR props + deleteContactAction"
```

---

## Task 7: Update Header — replace useLogout with Server Action form

**Files:**
- Modify: `apps/web/components/ui/header.tsx`

- [ ] **Step 1: Update header**

Wrap the logout button in a `<form action={logoutAction}>`. This means logout works even without JavaScript. The component stays `"use client"` is no longer needed — but since it's inside `ChatProvider`'s subtree which is already client, it can be a Server Component if moved outside. For simplicity, just remove the hook and keep the component as-is structurally (it's inside a client subtree so `"use client"` can be removed, but it doesn't matter either way). Remove `"use client"` since there's no longer any client hook.

```tsx
// apps/web/components/ui/header.tsx
import { LogOut } from "lucide-react";
import { Button } from "./button";
import { logoutAction } from "@/features/auth/actions/auth.actions";

const Header = () => {
    return (
        <header className="w-full h-16 bg-background border-b border-border flex items-center justify-between px-4">
            <h1 className="text-2xl font-bold font-secondary">Lychee Chat</h1>
            <form action={logoutAction}>
                <Button variant="ghost" size="icon" type="submit">
                    <LogOut size={20} />
                </Button>
            </form>
        </header>
    );
};

export { Header };
```

- [ ] **Step 2: Verify logout works**

Click the logout button → should redirect to `/login` and clear the session.

- [ ] **Step 3: Commit**

```bash
git add apps/web/components/ui/header.tsx
git commit -m "feat: replace useLogout hook with logoutAction Server Action form"
```

---

## Task 8: Remove React Query and all dead hook files

**Files:**
- Modify: `apps/web/app/layout.tsx`
- Delete: `apps/web/app/react-query-client.tsx`
- Delete: all 7 hook files listed below

- [ ] **Step 1: Remove ReactQueryProvider from layout**

```tsx
// apps/web/app/layout.tsx
import type { Metadata } from "next";
import { Lora, Figtree } from "next/font/google";
import "./globals.css";

const lora = Lora({ subsets: ["latin"], weight: ["400", "700"] });
const figtree = Figtree({ subsets: ["latin"], weight: ["400", "700"] });

export const metadata: Metadata = {
  title: "Lychee Chat",
  description: "A chat application.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`h-full antialiased ${lora.className} ${figtree.className}`}
    >
      <body className="min-h-full flex flex-col overflow-hidden">
        {children}
      </body>
    </html>
  );
}
```

- [ ] **Step 2: Delete dead files**

```bash
rm apps/web/app/react-query-client.tsx
rm apps/web/features/auth/hooks/useLogin.ts
rm apps/web/features/auth/hooks/useSignup.ts
rm apps/web/features/auth/hooks/useLogout.ts
rm apps/web/features/contact/hooks/useContact.ts
rm apps/web/features/contact/hooks/useDeleteContact.ts
rm apps/web/features/contact/hooks/useGetContacts.ts
rm apps/web/features/chat/hooks/useChat.ts
```

- [ ] **Step 3: Remove @tanstack/react-query from package.json**

In `apps/web/package.json`, remove the `@tanstack/react-query` entry from `dependencies`, then run:

```bash
npm install
```

- [ ] **Step 4: Run lint to catch any leftover imports**

```bash
cd apps/web && npm run lint
```

Fix any errors reported (likely stale imports referencing deleted files).

- [ ] **Step 5: Verify full app still works**

- Login → `/chat` redirect ✓
- Contacts list renders ✓
- Add contact → list refreshes ✓
- Delete contact → list refreshes, chat clears ✓
- Open chat with a contact → messages load ✓
- Send message → appears in chat ✓
- Logout → `/login` redirect ✓

- [ ] **Step 6: Commit**

```bash
git add apps/web/app/layout.tsx apps/web/package.json package-lock.json
git commit -m "chore: remove React Query, delete all replaced hook files"
```
