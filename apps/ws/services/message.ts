import Message from "@packages/db/models/Message";

export async function createMessage(chatId: string, senderId: string, content: string) {
    const message = await Message.create({ 
        chat: chatId, 
        senderId: senderId, 
        content: content 
    });
    console.log(`Message ${message.content} sent in chat ${chatId} by ${senderId}: ${content}`);

    return message;
}