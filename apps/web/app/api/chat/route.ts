import { connectToDb } from "@packages/db/mongoClient";
import { NextRequest, NextResponse } from "next/server";
import { createChat } from "@/features/chat/services/chat.service";

export async function POST(request: NextRequest) {
    try {
        await connectToDb();

        const { members } = await request.json();

        if (!members || !Array.isArray(members) || members.length < 2) {
            return NextResponse.json({ error: "At least 2 members are required to create a chat" }, { status: 400 });
        }

        const chat = await createChat(members);

        return NextResponse.json({ chat }, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: (error as Error).message }, { status: 500 });
    }
}