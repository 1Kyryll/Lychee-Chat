import mongoose from "mongoose";

const MessageSchema = new mongoose.Schema({
    chat: { type: mongoose.Schema.Types.ObjectId, ref: "Chat", required: true, index: true },
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, default: "" },
    media: [{ type: String }],
}, { timestamps: true });

export default mongoose.models.Message || mongoose.model("Message", MessageSchema);