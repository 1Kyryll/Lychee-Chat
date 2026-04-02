import { cookies } from "next/headers";
import { getCurrentUser } from "@/features/auth/services/auth.service";
import connectToDb from "@packages/db/mongoClient";
import { redirect } from "next/navigation";
import { Header } from "@/components/ui/header";
import { Sidebar, SidebarProvider, SidebarHeader, SidebarContent } from "@/components/ui/sidebar";
import ContactsList from "@/components/ContactsList";
import { getContacts } from "@/features/contact/services/contact.service";
import { Contact } from "@/features/contact/hooks/useGetContacts";
import { TextArea } from "@/components/ui/textArea";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";

export default async function Chat() {
    await connectToDb();    
            
    const token = (await cookies()).get("token")?.value;
    
    if (!token) {
        redirect("/login");
    }   
            
    const user = await getCurrentUser(token); 
    const initialContacts = await getContacts(user?._id) as Contact[];

    return (
        <div className="flex flex-col">
            <Header/>
            <div className="flex h-screen">
                <SidebarProvider>
                    <Sidebar>
                        <SidebarHeader />
                        <SidebarContent>
                            <ContactsList initialContacts={initialContacts} />
                        </SidebarContent>
                    </Sidebar>
                </SidebarProvider>
                <div className="min-h-full flex flex-col items-center flex-1">
                    <h1 className="text-4xl text-center font-bold mt-5">Welcome {user?.username}!</h1>
                    <div className="flex-1 overflow-y-auto flex flex-col items-center w-full">
                        <p className="font-secondary font-semibold">Chat</p>
                    </div> 
                    <div className="sticky bottom-10 w-4xl">
                        <TextArea placeholder="Type your message..." className="pr-15" />
                        <Button 
                            variant="default" 
                            size="icon" 
                            className="absolute right-2 top-1/2 -translate-y-1/2 focus:outline-none">
                            <Send size={16}/>
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
