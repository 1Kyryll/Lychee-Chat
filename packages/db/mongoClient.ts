import mongoose from "mongoose";

const DB_URI = process.env.DATABASE_URI;

export default async function connectToDb() {
    if (!DB_URI) {
        throw new Error("DATABASE_URI is not defined in environment variables");
    }

    if (mongoose.connection.readyState === 1) {
        console.log("Already connected to MongoDB");
        return mongoose; 
    }

    try {
        await mongoose.connect(DB_URI);
        console.log("Connected to MongoDB");
        
        return mongoose; 
    } catch (error) {
        console.error("Error connecting to MongoDB:", error);
        throw error;
    }
}