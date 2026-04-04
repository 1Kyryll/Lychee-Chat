import { NextRequest, NextResponse } from "next/server";
import { connectToDb } from "@packages/db/mongoClient";
import { deleteContact } from "@/features/contact/services/contact.service";

export async function POST(request: NextRequest) {
    try {
        await connectToDb();

        const { contactId, ownerId } = await request.json();

        if (!contactId || !ownerId) {
            return NextResponse.json({ error: "Contact ID and Owner ID are required" }, { status: 400 });
        }

        await deleteContact(contactId, ownerId);

        return NextResponse.json({ message: "Contact and Chat deleted successfully" }, { status: 200 });
    } catch (error) {
        return NextResponse.json({ error: (error as Error).message }, { status: 500 });
    }
}