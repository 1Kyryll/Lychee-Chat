export type User = { 
    _id: string;
    username: string;
    email: string;
}

export type Message = {
    _id: string;
    chat: string;
    senderId: string;
    content: string;
    createdAt: string;
}