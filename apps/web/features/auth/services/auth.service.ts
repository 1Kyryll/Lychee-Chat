import User from "@packages/db/models/User";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const SECRET_KEY = process.env.JWT_SECRET_KEY;

export async function signup(username: string, email: string, password: string) {
    if (!username || !email || !password) {
        throw new Error("All fields are required");
    }

    const userExists = await User.findOne({ $or: [{ username }, { email }] });
    
    if (userExists) {
        throw new Error("Username or email already exists");
    }

    const user = new User({
        username,
        email,
        passwordHash: await bcrypt.hash(password, 10),
    });

    await user.save();

    const token = jwt.sign(
        { userId: user._id }, 
        SECRET_KEY!, 
        { expiresIn: "7d" }
    );

    return { token, user };
}

