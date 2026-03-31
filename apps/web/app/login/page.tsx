"use client";

import { Button } from "@/components/ui/button";
import Card from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import * as React from "react";
import { useLogin } from "@/features/auth/hooks/useLogin";

export default function Login() {
    const [username, setUsername] = React.useState("");
    const [password, setPassword] = React.useState("");
    const [message, setMessage] = React.useState("");
    const [isError, setIsError] = React.useState(false);

    const { mutate: login } = useLogin();
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        login(
            { username, password },
            {
                onSuccess: (data) => { 
                    setMessage(`Login successful! Welcome, ${data.user?.username}!`);
                    setUsername("");
                    setPassword("");
                    setIsError(false);
                },
                onError: (error) => {
                    setMessage(error.message);
                    setIsError(true);
                }  
            }
        );
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center">
            <form onSubmit={handleSubmit}>
                <Card className="flex flex-col w-lg justify-center gap-6">
                    <h1 className="text-2xl text-center font-bold">Login Page</h1>
                    {message && (
                        <p className={`text-center text-md font-bold ${isError ? "text-red-500" : "text-foreground"}`}>
                            {message}
                        </p>
                    )}
                    <div> 
                        <Label size="lg" htmlFor="username">Username</Label>
                        <Input 
                            id="username" 
                            className="mt-2" 
                            placeholder="e.g. johndoe" 
                            value={username} 
                            onChange={(e) => setUsername(e.target.value)} />
                    </div>
                    <div>
                        <Label size="lg" htmlFor="password">Password</Label>
                        <Input 
                            id="password" 
                            className="mt-2" 
                            placeholder="********" 
                            type="password" 
                            value={password} 
                            onChange={(e) => setPassword(e.target.value)} />
                    </div>
                    <Button variant="default" size="md" type="submit">
                        Login
                    </Button>
                </Card>
            </form>
        </div>
    );
}