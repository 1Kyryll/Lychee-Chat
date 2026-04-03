import { NextRequest, NextResponse } from "next/server";
import { connectToDb } from "@packages/db/mongoClient";
import { addContact, getContacts } from "@/features/contact/services/contact.service";
import { getCurrentUserId } from "@/lib/jwt";

export async function POST(request: NextRequest) {
    try {
        await connectToDb();

        const token = request.cookies.get("token")?.value;

        if(!token) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { username } = await request.json();
        const ownerId = await getCurrentUserId(token);

        if (!ownerId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const contact = await addContact(username, ownerId); 
        
        return NextResponse.json({ contact }, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: (error as Error).message }, { status: 400 });
    }
}

export async function GET(request: NextRequest) {
    try {
        await connectToDb();

        const token = request.cookies.get("token")?.value;

        if(!token) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const ownerId = await getCurrentUserId(token);
        
        if (!ownerId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const contacts = await getContacts(ownerId);

        return NextResponse.json({ contacts }, { status: 200 });
    } catch (error) {
        return NextResponse.json({ error: (error as Error).message }, { status: 400 });
    }
}