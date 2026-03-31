import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "./lib/jwt";

export async function middleware(request: NextRequest) {
    const token = request.cookies.get("token")?.value;

    const isProtectedRoute = request.nextUrl.pathname.startsWith("/chat") ||
        request.nextUrl.pathname.startsWith("/profile");
    
    if (isProtectedRoute) {
        if (!token) {
            return NextResponse.redirect(new URL("/login", request.url));
        }

        const isValid = await verifyToken(token);
        if (!isValid) {
            return NextResponse.redirect(new URL("/login", request.url));
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/chat/:path*", "/profile/:path*"],
};