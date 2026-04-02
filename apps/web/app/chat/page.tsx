import { cookies } from "next/headers";
import { getCurrentUser } from "@/features/auth/services/auth.service";
import connectToDb from "@packages/db/mongoClient";
import { redirect } from "next/navigation";
import { Header } from "@/components/ui/header";
import { Sidebar, SidebarProvider, SidebarHeader, SidebarContent } from "@/components/ui/sidebar";
import ContactsList from "@/components/ContactsList";
import { getContacts } from "@/features/contact/services/contact.service";
import { Contact } from "@/features/contact/hooks/useGetContacts";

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
                <div className="min-h-screen flex flex-col items-center flex-1">
                    <h1 className="text-4xl text-center font-bold mt-5">Welcome {user?.username}!</h1>
                </div>
            </div>
        </div>
    );
}
