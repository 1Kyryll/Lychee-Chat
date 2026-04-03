import { NextRequest, NextResponse } from "next/server";
import { signup } from "@/features/auth/services/auth.service";
import { connectToDb } from "@packages/db/mongoClient";

export async function POST(request: NextRequest) {
    try {
        await connectToDb(); 

        const { username, email, password } = await request.json();

        const { token, user } = await signup(username, email, password);
        const res = NextResponse.json({ user }, { status: 201 });
        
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