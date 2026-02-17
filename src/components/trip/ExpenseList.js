import EmptyState from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, getMemberLabel } from "@/lib/calculations";

export default function ExpenseList({ expenses, currentUserId, memberDirectory }) {
  if (expenses.length === 0) {
    return (
      <EmptyState
        title="No expenses yet"
        description="Add your first shared expense to start calculating balances."
      />
    );
  }

  return (
    <div className="space-y-3">
      {expenses.map((expense) => (
        <Card key={expense.id} className="border-border/60">
          <CardHeader className="gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <CardTitle className="text-base">{expense.title}</CardTitle>
              <p className="text-muted-foreground mt-1 text-sm">
                Paid by {getMemberLabel(expense.paid_by, currentUserId, memberDirectory)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-lg font-semibold">{formatCurrency(expense.amount)}</p>
              <Badge variant="secondary" className="mt-1">
                {new Date(expense.created_at).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-0" />
        </Card>
      ))}
    </div>
  );
}
