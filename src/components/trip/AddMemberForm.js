"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { MailPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { getErrorMessage } from "@/lib/errorMessages";

const initialState = { error: "", errorCode: "" };

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" size="sm" disabled={pending}>
      <MailPlus className="size-4" />
      {pending ? "Adding..." : "Add member"}
    </Button>
  );
}

export default function AddMemberForm({ addMemberAction }) {
  const [state, formAction] = useActionState(addMemberAction, initialState);

  return (
    <form action={formAction} className="space-y-3">
      <div className="space-y-2">
        <Label htmlFor="member-email" className="text-xs">
          Member email
        </Label>
        <Input
          id="member-email"
          type="email"
          name="memberEmail"
          required
          placeholder="friend@example.com"
        />
      </div>
      {state.error ? (
        <Alert variant="destructive">
          <AlertTitle>Add member failed</AlertTitle>
          <AlertDescription>
            {getErrorMessage(state.errorCode, state.error)}
            {state.errorCode ? (
              <span className="mt-1 block text-xs opacity-80">{state.errorCode}</span>
            ) : null}
          </AlertDescription>
        </Alert>
      ) : null}
      <div className="flex justify-end">
        <SubmitButton />
      </div>
    </form>
  );
}
