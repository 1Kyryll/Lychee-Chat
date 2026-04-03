import { cookies } from "next/headers";
import { getCurrentUser } from "@/features/auth/services/auth.service";
import { connectToDb } from "@packages/db/mongoClient";
import { redirect } from "next/navigation";
import { Header } from "@/components/ui/header";
import { Sidebar, SidebarProvider, SidebarHeader, SidebarContent } from "@/components/ui/sidebar";
import ContactsList from "@/components/ContactsList";
import { getContacts } from "@/features/contact/services/contact.service";
import { Contact } from "@/features/contact/hooks/useGetContacts";
import ChatArea from "@/components/ChatArea";
import { ChatProvider } from "@/features/chat/context/ChatContext";

export default async function Chat() {
    await connectToDb();    

    const token = (await cookies()).get("token")?.value;
    
    if (!token) {
        redirect("/login");
    }   
            
    const user = await getCurrentUser(token);
    
    if (!user) {
        redirect("/login");
    }

    const initialContacts = await getContacts(user._id) as Contact[];

    return (
        <div className="flex flex-col h-screen overflow-hidden">
            <Header/>
            <div className="flex flex-1 overflow-hidden">
                <ChatProvider>
                    <SidebarProvider>
                        <Sidebar>
                            <SidebarHeader />
                            <SidebarContent>
                                <ContactsList 
                                    initialContacts={initialContacts} 
                                    user={user} />
                            </SidebarContent>
                        </Sidebar>
                    </SidebarProvider>
                    <ChatArea user={user} />
                </ChatProvider>
            </div>
        </div>
    );
}