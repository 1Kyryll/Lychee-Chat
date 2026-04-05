import { getChatMessages } from "@/features/chat/services/chat.service";
import { NextRequest, NextResponse } from "next/server";
import { connectToDb } from "@packages/db/mongoClient";

export async function GET(request: NextRequest, { params }: { params: Promise<{ chatId: string }> }) {
    try {
        await connectToDb();

        const { chatId } = await params;

        const messages = await getChatMessages(chatId);

        return NextResponse.json({ messages: messages ?? [] }, { status: 200 });
    } catch (error) {
        return NextResponse.json({ error: (error as Error).message }, { status: 400 });
    }
}