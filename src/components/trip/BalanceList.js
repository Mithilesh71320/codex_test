import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, getMemberLabel } from "@/lib/calculations";

function BalanceCard({ row, currentUserId, memberDirectory }) {
  const status =
    row.net > 0
      ? { text: "Gets back", className: "bg-emerald-100 text-emerald-800" }
      : row.net < 0
        ? { text: "Owes", className: "bg-red-100 text-red-800" }
        : { text: "Settled", className: "bg-slate-100 text-slate-700" };

  return (
    <Card className="border-border/60">
      <CardHeader className="gap-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">
            {getMemberLabel(row.userId, currentUserId, memberDirectory)}
          </CardTitle>
          <Badge className={status.className}>{status.text}</Badge>
        </div>
      </CardHeader>
      <CardContent className="grid grid-cols-3 gap-2 pt-0 text-sm">
        <div>
          <p className="text-muted-foreground">Spent</p>
          <p className="font-medium">{formatCurrency(row.paid)}</p>
        </div>
        <div>
          <p className="text-muted-foreground">Share</p>
          <p className="font-medium">{formatCurrency(row.share)}</p>
        </div>
        <div>
          <p className="text-muted-foreground">Net</p>
          <p className="font-semibold">{formatCurrency(Math.abs(row.net))}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function BalanceList({ balances, currentUserId, memberDirectory }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {balances.map((row) => (
        <BalanceCard
          key={row.userId}
          row={row}
          currentUserId={currentUserId}
          memberDirectory={memberDirectory}
        />
      ))}
    </div>
  );
}
