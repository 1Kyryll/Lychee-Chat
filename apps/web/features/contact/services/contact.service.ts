import { deleteChat } from "@/features/chat/services/chat.service";
import Contact from "@packages/db/models/Contact";
import User from "@packages/db/models/User";
import { setCache, getCache, invalidateCache, cacheKeys } from "@packages/redis/redisCache";

export async function addContact(username: string, ownerId: string) {
    if (!username) {
        throw new Error("Username is required");
    }

    const user = await User.findOne({ username }).select("-passwordHash");

    if (!user) {
        throw new Error("User not found");
    }

    if (user._id.toString() === ownerId) {
        throw new Error("You cannot add yourself");
    }

    const existing = await Contact.findOne({
        owner: ownerId,
        user: user._id,
    });

    if (existing) {
        throw new Error("Contact already exists");
    }

    const [ownerContact, userContact] = await Contact.create([{
        owner: ownerId,
        user: user._id,
    }, {
        owner: user._id,
        user: ownerId,
    }]);

    await ownerContact.populate("user", "username");

    await invalidateCache(cacheKeys.contact(ownerId, user._id.toString()));
    await invalidateCache(cacheKeys.contacts(ownerId));

    return JSON.parse(JSON.stringify(ownerContact));
}

export async function getContacts(ownerId: string) {
    const cache = await getCache(cacheKeys.contacts(ownerId));

    if (cache) {
        console.log("Contacts from CACHE for ownerId:", ownerId);
        return cache;
    }

    const contacts = await Contact.find({ owner: ownerId }).populate("user", "username").lean();

    if (contacts.length === 0) {
        return []; 
    }

    await setCache(cacheKeys.contacts(ownerId), contacts);
    console.log("Contacts from DB for ownerId:", ownerId);

    return JSON.parse(JSON.stringify(contacts));
}

export async function deleteContact(contactId: string, ownerId: string) {
    const contact = await Contact.findById(contactId);

    if (!contact) {
        throw new Error("Contact not found");
    }

    const contactUserId = contact.user.toString();

    await Contact.deleteMany({
        $or: [
            { _id: contactId },
            { owner: contact.user, user: contact.owner },
            { owner: contact.owner, user: contact.user }
        ]
    });

    await invalidateCache(cacheKeys.contact(ownerId, contactUserId));
    await invalidateCache(cacheKeys.contacts(ownerId));

    await deleteChat(undefined, [ownerId, contactUserId]);

    return true;
}