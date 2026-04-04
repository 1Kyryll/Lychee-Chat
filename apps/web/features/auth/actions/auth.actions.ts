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
