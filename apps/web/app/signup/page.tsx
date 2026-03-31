"use client";

import { Button } from "@/components/ui/button";
import Card from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import * as React from "react";
import { useSignup } from "@/features/auth/hooks/useSignup";
import validator from "validator";

export default function Signup() {
    const [username, setUsername] = React.useState("");
    const [email, setEmail] = React.useState("");
    const [password, setPassword] = React.useState("");
    const [message, setMessage] = React.useState("");
    const [isError, setIsError] = React.useState(false);

    const { mutate: signup } = useSignup();
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        signup(
            { username, email, password },
            {
                onSuccess: (data) => { 
                    setMessage(`Signup successful! You can now log in. Welcome, ${data.user?.username}!`);
                    setUsername("");
                    setEmail("");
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
                    <h1 className="text-2xl text-center font-bold">Signup Page</h1>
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
                        <Label size="lg" htmlFor="email">Email</Label>
                        <Input 
                            id="email" 
                            className="mt-2" 
                            placeholder="youremail@example.com" 
                            value={email} 
                            onChange={(e) => {
                                    if (!validator.isEmail(e.target.value) && e.target.value !== "") {
                                        setIsError(true);
                                        setMessage("Please enter a valid email address.");
                                    } else {    
                                        setIsError(false);
                                        setMessage("");
                                    }
                                    setEmail(e.target.value);
                                }}/>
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
                        Sign Up
                    </Button>
                </Card>
            </form>
        </div>
    );
}