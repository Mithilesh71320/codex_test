import { UserRound } from "lucide-react";
import { getMemberLabel, getMemberSecondaryLabel } from "@/lib/calculations";
import AddMemberForm from "@/components/trip/AddMemberForm";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function TripMembersSidebar({
  members,
  currentUserId,
  memberDirectory,
  canManageMembers,
  addMemberAction,
}) {
  return (
    <Card className="h-fit border-border/60 shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <UserRound className="text-muted-foreground size-4" />
          Members
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="space-y-2">
          {members.map((member) => {
            const label = getMemberLabel(member.user_id, currentUserId, memberDirectory);
            const secondary = getMemberSecondaryLabel(
              member.user_id,
              currentUserId,
              memberDirectory
            );
            return (
              <li
                key={member.id}
                className="bg-muted/40 flex items-center justify-between rounded-lg border px-3 py-2"
              >
                <div className="flex items-center gap-2">
                  <Avatar className="size-7">
                    <AvatarFallback>{label.slice(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm leading-none">{label}</p>
                    {secondary ? (
                      <p className="text-muted-foreground mt-1 text-xs">{secondary}</p>
                    ) : null}
                  </div>
                </div>
                {member.user_id === currentUserId ? <Badge>You</Badge> : null}
              </li>
            );
          })}
        </ul>

        <Separator />

        {canManageMembers ? (
          <AddMemberForm addMemberAction={addMemberAction} />
        ) : (
          <p className="text-muted-foreground text-xs">
            Only the trip creator can add members.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
