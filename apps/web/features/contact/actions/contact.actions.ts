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
    const username = formData.get("username");
    if (!username || typeof username !== "string") return { error: "Username is required" };

    try {
        const token = (await cookies()).get("token")?.value;
        if (!token) return { error: "Unauthorized" };

        const ownerId = await getCurrentUserId(token);
        if (!ownerId) return { error: "Unauthorized" };

        await connectToDb();
        await addContact(username, ownerId);
        revalidatePath("/chat");
    } catch (error) {
        return { error: error instanceof Error ? error.message : "An unexpected error occurred" };
    }

    return null;
}

export async function deleteContactAction(contactId: string): Promise<ActionState> {
    try {
        const token = (await cookies()).get("token")?.value;
        if (!token) return { error: "Unauthorized" };

        const ownerId = await getCurrentUserId(token);
        if (!ownerId) return { error: "Unauthorized" };

        await connectToDb();
        await deleteContact(contactId, ownerId);
        revalidatePath("/chat");
    } catch (error) {
        return { error: error instanceof Error ? error.message : "An unexpected error occurred" };
    }

    return null;
}
