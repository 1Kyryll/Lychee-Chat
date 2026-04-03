import mongoose from "mongoose";

const ChatSchema = new mongoose.Schema({
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }],
    isGroup: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.models.Chat || mongoose.model("Chat", ChatSchema);