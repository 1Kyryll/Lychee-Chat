import { NextRequest, NextResponse } from "next/server";
import { login } from "@/features/auth/services/auth.service";
import { connectToDb } from "@packages/db/mongoClient";

export async function POST(request: NextRequest) {
    try {
        await connectToDb(); 

        const { username, password } = await request.json();

        const { token, user } = await login(username, password);
        const res = NextResponse.json({ user }, { status: 200 });
        
        res.cookies.set("token", token, 
            { 
                httpOnly: true, 
                secure: true, 
                path: "/", 
                maxAge: 7 * 24 * 60 * 60 
            }
        );
        
        return res;
    } catch (error) {
        return NextResponse.json({ error: (error as Error).message }, { status: 400 });
    }
}