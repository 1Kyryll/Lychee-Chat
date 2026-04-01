import User from "@packages/db/models/User";
import { getCurrentUserId } from "@/lib/jwt";

export async function getCurrentUser(token: string) {
    const userId = await getCurrentUserId(token);
    
    if (!userId) return null;

    const user = await User.findById(userId).select("-passwordHash");
    
    return user;
}