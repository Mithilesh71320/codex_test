"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { LogIn, UserPlus } from "lucide-react";
import { loginAction, signupAction } from "@/app/login/actions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const initialState = { error: "", success: "" };

function SubmitButton({ label, pendingLabel, icon }) {
  const { pending } = useFormStatus();
  const Icon = icon;

  return (
    <Button type="submit" disabled={pending} className="w-full">
      <Icon className="size-4" />
      {pending ? pendingLabel : label}
    </Button>
  );
}

function LoginTab({ nextPath }) {
  const [loginState, loginFormAction] = useActionState(loginAction, initialState);

  return (
    <form action={loginFormAction} className="space-y-4">
      <input type="hidden" name="next" value={nextPath} />
      <div className="space-y-2">
        <Label htmlFor="login-email">Email</Label>
        <Input id="login-email" type="email" name="email" autoComplete="email" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="login-password">Password</Label>
        <Input
          id="login-password"
          type="password"
          name="password"
          autoComplete="current-password"
          minLength={6}
          required
        />
      </div>
      {loginState.error ? (
        <Alert variant="destructive">
          <AlertTitle>Login failed</AlertTitle>
          <AlertDescription>{loginState.error}</AlertDescription>
        </Alert>
      ) : null}
      <SubmitButton label="Log In" pendingLabel="Logging in..." icon={LogIn} />
    </form>
  );
}

function SignupTab({ nextPath }) {
  const [signupState, signupFormAction] = useActionState(signupAction, initialState);

  return (
    <form action={signupFormAction} className="space-y-4">
      <input type="hidden" name="next" value={nextPath} />
      <div className="space-y-2">
        <Label htmlFor="signup-email">Email</Label>
        <Input id="signup-email" type="email" name="email" autoComplete="email" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="signup-password">Password</Label>
        <Input
          id="signup-password"
          type="password"
          name="password"
          autoComplete="new-password"
          minLength={6}
          required
        />
      </div>
      {signupState.error ? (
        <Alert variant="destructive">
          <AlertTitle>Signup failed</AlertTitle>
          <AlertDescription>{signupState.error}</AlertDescription>
        </Alert>
      ) : null}
      {signupState.success ? (
        <Alert>
          <AlertTitle>Success</AlertTitle>
          <AlertDescription>{signupState.success}</AlertDescription>
        </Alert>
      ) : null}
      <SubmitButton label="Create Account" pendingLabel="Creating account..." icon={UserPlus} />
    </form>
  );
}

export default function AuthForm({ nextPath }) {
  return (
    <Card className="w-full max-w-lg border-border/60 shadow-xl">
      <CardHeader className="space-y-2 text-center">
        <CardTitle className="text-2xl">Trip Expense Splitter</CardTitle>
        <CardDescription>
          Professional group expense management with minimal settlement payments.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="login" className="w-full gap-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">Log in</TabsTrigger>
            <TabsTrigger value="signup">Create account</TabsTrigger>
          </TabsList>
          <TabsContent value="login">
            <LoginTab nextPath={nextPath} />
          </TabsContent>
          <TabsContent value="signup">
            <SignupTab nextPath={nextPath} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
