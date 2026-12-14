import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Clock, Loader2, Plus, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useBudget, useInvalidateRnD, useTransactions, rndKeys } from "@/hooks/useRnDData";
import { createTransaction } from "@/lib/rnd-data.functions";

export const RnDWallet = () => {
  const invalidate = useInvalidateRnD();
  const { data: budget, isLoading: budgetLoading, error: budgetError } = useBudget();
  const { data: transactions = [], isLoading: transactionsLoading, error: transactionsError } = useTransactions();
  const addTransaction = useServerFn(createTransaction);
  const [formOpen, setFormOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<"credit" | "deduction">("deduction");
  const [saving, setSaving] = useState(false);

  const totalBudget = budget?.total_budget ?? 0;
  const spent = transactions.reduce((sum, tx) => sum + (tx.amount < 0 && tx.status === "completed" ? Math.abs(tx.amount) : 0), 0);
  const credited = transactions.reduce((sum, tx) => sum + (tx.amount > 0 && tx.status === "completed" ? tx.amount : 0), 0);
  const availableBudget = Math.max(0, totalBudget + credited - spent);
  const usagePercentage = totalBudget > 0 ? Math.min(100, (spent / totalBudget) * 100) : 0;

  const handleSave = async () => {
    const parsedAmount = Number(amount);
    if (!budget?.id) {
      toast.error("No active budget is available");
      return;
    }
    if (description.trim().length < 2 || !Number.isSafeInteger(parsedAmount) || parsedAmount <= 0) {
      toast.error("Enter a description and a whole-number amount greater than zero");
      return;
    }
    setSaving(true);
    try {
      await addTransaction({ data: { budget_id: budget.id, description: description.trim(), amount: parsedAmount, type } });
      await invalidate(rndKeys.transactions);
      setDescription("");
      setAmount("");
      setFormOpen(false);
      toast.success("Wallet transaction recorded");
    } catch (error) {
      toast.error("Could not record transaction", { description: error instanceof Error ? error.message : undefined });
    } finally {
      setSaving(false);
    }
  };

  if (budgetLoading) return <Card className="panel p-6 text-sm text-muted-foreground">Loading wallet…</Card>;
  if (budgetError || transactionsError) return <Card className="border-danger/40 p-6 text-sm text-danger">Could not load the saved R&amp;D wallet. Please try again.</Card>;
  if (!budget) return <Card className="panel p-6 text-sm text-muted-foreground">No active budget is set up yet.</Card>;

  return (
    <Card className="panel space-y-5 p-4 sm:p-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2"><Wallet className="h-5 w-5 text-success" /><h3 className="font-display font-semibold text-foreground">R&amp;D Budget</h3></div>
        <div className="flex items-center gap-3"><span className="text-xs text-muted-foreground">{budget.period} · {budget.currency}</span><Button size="sm" onClick={() => setFormOpen((open) => !open)}><Plus className="mr-2 h-4 w-4" />Record transaction</Button></div>
      </header>

      <section className="space-y-3 rounded-lg border border-border bg-surface-2/50 p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2"><span className="text-sm text-muted-foreground">Available budget</span><strong className="font-display text-2xl text-success">{budget.currency} {availableBudget.toLocaleString()}</strong></div>
        <div className="flex justify-between text-xs text-muted-foreground"><span>Spent: {budget.currency} {spent.toLocaleString()}</span><span>Budget: {budget.currency} {totalBudget.toLocaleString()}</span></div>
        <Progress value={usagePercentage} className="h-2" />
        <p className="text-xs text-muted-foreground">{usagePercentage.toFixed(1)}% of current budget used · {transactions.filter((tx) => tx.status === "pending").length} pending</p>
      </section>

      {formOpen && <section className="grid gap-3 rounded-lg border border-border p-4 md:grid-cols-[minmax(0,1fr)_8rem_10rem_auto]">
        <Input aria-label="Transaction description" placeholder="Description" value={description} onChange={(event) => setDescription(event.target.value)} />
        <Input aria-label="Transaction amount" type="number" min="1" step="1" placeholder="Amount" value={amount} onChange={(event) => setAmount(event.target.value)} />
        <Select value={type} onValueChange={(value) => setType(value as "credit" | "deduction")}><SelectTrigger aria-label="Transaction type"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="deduction">Expense</SelectItem><SelectItem value="credit">Credit</SelectItem></SelectContent></Select>
        <Button onClick={handleSave} disabled={saving}>{saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save</Button>
      </section>}

      <section className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-border p-3"><p className="text-sm font-semibold text-foreground">{transactions.filter((tx) => tx.status === "completed").length} completed entries</p><p className="mt-1 text-xs text-muted-foreground">Calculated from the saved wallet ledger</p></div>
        <div className="rounded-lg border border-border p-3"><p className="text-sm font-semibold text-foreground">{budget.currency} {credited.toLocaleString()} credited</p><p className="mt-1 text-xs text-muted-foreground">Completed credits in this budget</p></div>
      </section>

      <section className="space-y-2">
        <div className="flex items-center justify-between"><p className="text-sm font-semibold text-foreground">Recent transactions</p><span className="text-xs text-muted-foreground">{transactions.length} records</span></div>
        {transactionsLoading ? <p className="py-4 text-sm text-muted-foreground">Loading transactions…</p> : transactions.length === 0 ? <p className="py-4 text-sm text-muted-foreground">No transactions have been recorded.</p> : transactions.map((tx) => {
          const isCredit = tx.type === "credit";
          return <div key={tx.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface-2/30 p-3">
            <div className="flex min-w-0 items-center gap-3"><span className={isCredit ? "text-success" : "text-warning"}>{isCredit ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}</span><div className="min-w-0"><p className="truncate text-sm text-foreground">{tx.description}</p><p className="text-xs text-muted-foreground">{new Date(`${tx.occurred_on}T00:00:00`).toLocaleDateString()}</p></div></div>
            <div className="flex items-center gap-3"><span className="text-sm font-semibold text-foreground">{isCredit ? "+" : "−"}{budget.currency} {Math.abs(tx.amount).toLocaleString()}</span>{tx.status === "pending" && <span className="inline-flex items-center gap-1 text-xs text-warning"><Clock className="h-3 w-3" />Pending</span>}</div>
          </div>;
        })}
      </section>
    </Card>
  );
};