"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connectToDb } from "@packages/db/mongoClient";
import { login, signup } from "@/features/auth/services/auth.service";

type ActionState = { error: string } | null;

const TOKEN_COOKIE_OPTIONS = {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
} as const;

export async function loginAction(
    prevState: ActionState,
    formData: FormData
): Promise<ActionState> {
    const username = formData.get("username") as string;
    const password = formData.get("password") as string;

    if (!username || !password) return { error: "All fields are required" };

    try {
        await connectToDb();
        const { token } = await login(username, password);

        (await cookies()).set("token", token, TOKEN_COOKIE_OPTIONS);
    } catch (error) {
        return { error: error instanceof Error ? error.message : "An unexpected error occurred" };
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

    if (!username || !email || !password) return { error: "All fields are required" };

    try {
        await connectToDb();
        const { token } = await signup(username, email, password);

        (await cookies()).set("token", token, TOKEN_COOKIE_OPTIONS);
    } catch (error) {
        return { error: error instanceof Error ? error.message : "An unexpected error occurred" };
    }

    redirect("/chat");
}

export async function logoutAction(): Promise<void> {
    (await cookies()).set("token", "", {
        ...TOKEN_COOKIE_OPTIONS,
        maxAge: 0,
    });

    redirect("/login");
}
