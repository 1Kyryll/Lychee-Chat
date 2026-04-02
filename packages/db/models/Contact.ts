import mongoose from "mongoose";

const ContactSchema = new mongoose.Schema({
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true });

ContactSchema.index({ owner: 1, user: 1 }, { unique: true });

export default mongoose.models.Contact || mongoose.model("Contact", ContactSchema);