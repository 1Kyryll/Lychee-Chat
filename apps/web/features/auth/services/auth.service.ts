import User from "@packages/db/models/User";
import bcrypt from "bcryptjs";
import { signToken } from "@/lib/jwt";

export async function signup(username: string, email: string, password: string) {
    if (!username || !email || !password) {
        throw new Error("All fields are required");
    }

    const userExists = await User.findOne({ $or: [{ username }, { email }] });
    
    if (userExists) {
        throw new Error("User already exists");
    }

    const user = new User({
        username,
        email,
        passwordHash: await bcrypt.hash(password, 10),
    });

    await user.save();

    const token = await signToken({ userId: user._id });

    return { token, user };
}
