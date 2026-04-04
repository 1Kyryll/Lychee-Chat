"use client";

import { useActionState } from "react";
import { signupAction } from "@/features/auth/actions/auth.actions";
import { Button } from "@/components/ui/button";
import Card from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import * as React from "react";
import validator from "validator";

export default function SignupForm() {
    const [state, formAction, pending] = useActionState(signupAction, null);
    const [emailError, setEmailError] = React.useState("");

    return (
        <div className="min-h-screen flex flex-col items-center justify-center">
            <form action={formAction}>
                <Card className="flex flex-col w-lg justify-center gap-6">
                    <h1 className="text-2xl text-center font-bold">Signup Page</h1>
                    {state?.error && (
                        <p className="text-center text-md font-bold text-red-500">
                            {state.error}
                        </p>
                    )}
                    {emailError && (
                        <p className="text-center text-md font-bold text-red-500">
                            {emailError}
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
                        <Label size="lg" htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            name="email"
                            className="mt-2"
                            placeholder="youremail@example.com"
                            onChange={(e) => {
                                if (e.target.value !== "" && !validator.isEmail(e.target.value)) {
                                    setEmailError("Please enter a valid email address.");
                                } else {
                                    setEmailError("");
                                }
                            }}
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
                        {pending ? "Signing up..." : "Sign Up"}
                    </Button>
                </Card>
            </form>
        </div>
    );
}
