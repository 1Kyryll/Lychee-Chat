"use client";

import { useActionState } from "react";
import { loginAction } from "@/features/auth/actions/auth.actions";
import { Button } from "@/components/ui/button";
import Card from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginForm() {
    const [state, formAction, pending] = useActionState(loginAction, null);

    return (
        <div className="min-h-screen flex flex-col items-center justify-center">
            <form action={formAction}>
                <Card className="flex flex-col w-lg justify-center gap-6">
                    <h1 className="text-2xl text-center font-bold">Login Page</h1>
                    {state?.error && (
                        <p className="text-center text-md font-bold text-red-500">
                            {state.error}
                        </p>
                    )}
                    <div>
                        <Label size="lg" htmlFor="username">Username</Label>
                        <Input
                            id="username"
                            name="username"
                            className="mt-2"
                            placeholder="e.g. johndoe"
                        />
                    </div>
                    <div>
                        <Label size="lg" htmlFor="password">Password</Label>
                        <Input
                            id="password"
                            name="password"
                            className="mt-2"
                            placeholder="********"
                            type="password"
                        />
                    </div>
                    <Button variant="default" size="md" type="submit" disabled={pending}>
                        {pending ? "Logging in..." : "Login"}
                    </Button>
                </Card>
            </form>
        </div>
    );
}
