import Chat from "@packages/db/models/Chat";

export async function createChat(members: any[]) {
    let chat = await Chat.findOne({ members: { $all: members } });

    if (!chat) {
        chat = await Chat.create({ members });
        console.log(`Created chat: ${chat._id} with members ${members.join(", ")}`);
    } else {
        console.log(`Found chat: ${chat._id} with members ${members.join(", ")}`);
    }

    return chat;
}