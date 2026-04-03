import { SignJWT, jwtVerify } from "jose"

const SECRET_KEY = new TextEncoder().encode(process.env.JWT_SECRET_KEY);

export async function signToken(payload: { userId: string }, expiresIn: string = "7d") {
    const token = await new SignJWT(payload)
        .setProtectedHeader({ alg: "HS256" })
        .setExpirationTime(expiresIn)
        .sign(SECRET_KEY);
    return token;
}

export async function verifyToken(token: string) {
    try {
        const { payload } = await jwtVerify(token, SECRET_KEY);
        return payload;
    } catch {
        return null;
    }
}

export async function getCurrentUserId(token: string) {
    const payload = await verifyToken(token);
    
    if (!payload) return null;
    
    return payload.userId as string;
}
