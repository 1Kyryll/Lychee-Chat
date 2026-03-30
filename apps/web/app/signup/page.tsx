import { Button } from "@/components/ui/button";
import Card from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Signup() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center">
        <Card className="flex flex-col w-lg justify-center gap-6">
            <h1 className="text-2xl text-center font-bold">Signup Page</h1>
            <div> 
                <Label size="lg" htmlFor="username">Username</Label>
                <Input id="username" className="mt-2" placeholder="e.g. johndoe" />
            </div>
            <div> 
                <Label size="lg" htmlFor="email">Email</Label>
                <Input id="email" className="mt-2" placeholder="youremail@example.com" />
            </div>
            <div>
                <Label size="lg" htmlFor="password">Password</Label>
                <Input id="password" className="mt-2" placeholder="********" type="password" />
            </div>
            <Button variant="default" size="md">
                Sign Up
            </Button>
        </Card>
    </div>
);
}