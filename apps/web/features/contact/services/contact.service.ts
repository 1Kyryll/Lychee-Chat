import Contact from "@packages/db/models/Contact";
import User from "@packages/db/models/User";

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

    return JSON.parse(JSON.stringify(ownerContact));
}

export async function getContacts(ownerId: string) {
    const contacts = await Contact.find({ owner: ownerId }).populate("user", "username").lean();

    if (contacts.length === 0) {
        return []; 
    }

    return JSON.parse(JSON.stringify(contacts));
}