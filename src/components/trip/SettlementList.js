import { ArrowRightLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, getMemberLabel } from "@/lib/calculations";

export default function SettlementList({ settlements, currentUserId, memberDirectory }) {
  return (
    <div className="space-y-3">
      {settlements.map((settlement, index) => (
        <Card key={`${settlement.from}-${settlement.to}-${index}`} className="border-border/60">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ArrowRightLeft className="text-muted-foreground size-4" />
              Settlement #{index + 1}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 pt-0">
            <p className="text-sm">
              <span className="font-semibold">
                {getMemberLabel(settlement.from, currentUserId, memberDirectory)}
              </span>{" "}
              pays{" "}
              <span className="font-semibold">
                {getMemberLabel(settlement.to, currentUserId, memberDirectory)}
              </span>
            </p>
            <Badge variant="secondary" className="text-sm">
              {formatCurrency(settlement.amount)}
            </Badge>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
