"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { PlusCircle } from "lucide-react";
import { createTripAction } from "@/app/dashboard/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { getErrorMessage } from "@/lib/errorMessages";

const initialState = { error: "", errorCode: "" };

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Creating..." : "Create trip"}
    </Button>
  );
}

export default function CreateTripModal() {
  const [state, formAction] = useActionState(createTripAction, initialState);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="size-4" />
          Create trip
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create a new trip</DialogTitle>
          <DialogDescription>
            Add a trip name and start tracking shared expenses with your group.
          </DialogDescription>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="trip-name">Trip name</Label>
            <Input
              id="trip-name"
              type="text"
              name="tripName"
              required
              maxLength={80}
              placeholder="Goa Weekend"
            />
          </div>
          {state.error ? (
            <Alert variant="destructive">
              <AlertTitle>Unable to create trip</AlertTitle>
              <AlertDescription>
                {getErrorMessage(state.errorCode, state.error)}
                {state.errorCode ? (
                  <span className="mt-1 block text-xs opacity-80">{state.errorCode}</span>
                ) : null}
              </AlertDescription>
            </Alert>
          ) : null}
          <DialogFooter>
            <SubmitButton />
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
