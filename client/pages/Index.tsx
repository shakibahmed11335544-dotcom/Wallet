import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useWallet, type Range, type TransactionType } from "@/hooks/useWallet";
import { useCurrency } from "@/hooks/useCurrency";
import { Plus, ArrowDownCircle, ArrowUpCircle, Trash2 } from "lucide-react";

export default function Index() {
  const { transactions, addTransaction, deleteTransaction, getTotals } = useWallet();
  const { format } = useCurrency();
  const [range, setRange] = useState<Range>("month");
  const [open, setOpen] = useState(false);

  const totals = getTotals(range);
  const filtered = useMemo(() => filterByRange(transactions, range), [transactions, range]);
  const groups = useMemo(() => groupByDay(filtered), [filtered]);

  return (
    <div className="space-y-6">
      <BalanceCard totals={totals} range={range} onRangeChange={setRange} />

      <section className="grid grid-cols-2 gap-3">
        <StatPill label="Cash In" value={totals.cashIn} icon={<ArrowDownCircle className="text-emerald-500" />} positive />
        <StatPill label="Cash Out" value={totals.cashOut} icon={<ArrowUpCircle className="text-rose-500" />} />
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium text-muted-foreground">Recent Transactions</h2>
          <AddTransactionButton open={open} setOpen={setOpen} onAdd={(t) => addTransaction(t)} />
        </div>
        <div className="space-y-6">
          {groups.length === 0 ? (
            <Card className="p-6 text-center text-sm text-muted-foreground">No transactions in this range. Add one to get started.</Card>
          ) : (
            groups.map((g) => (
              <div key={g.label} className="space-y-2">
                <div className="text-xs text-muted-foreground">{g.label}</div>
                <div className="rounded-xl border bg-card">
                  {g.items.map((t, idx) => (
                    <div key={t.id} className="flex items-center gap-3 px-4 py-3">
                      <div className={
                        t.type === "in"
                          ? "grid h-10 w-10 place-items-center rounded-full bg-emerald-500/10 text-emerald-600"
                          : "grid h-10 w-10 place-items-center rounded-full bg-rose-500/10 text-rose-600"
                      }>
                        {t.type === "in" ? <ArrowDownCircle /> : <ArrowUpCircle />}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <div className="font-medium leading-none">{t.category}</div>
                          <div className={t.type === "in" ? "text-emerald-600" : "text-rose-600"}>
                            {t.type === "in" ? "+" : "-"}
                            {format(t.amount)}
                          </div>
                        </div>
                        <div className="text-xs text-muted-foreground">{new Date(t.date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}{t.note ? ` • ${t.note}` : ""}</div>
                      </div>
                      <button
                        className="rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-foreground"
                        aria-label="Delete transaction"
                        onClick={() => deleteTransaction(t.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

function BalanceCard({ totals, range, onRangeChange }: { totals: { balance: number; cashIn: number; cashOut: number }; range: Range; onRangeChange: (r: Range) => void }) {
  const { format } = useCurrency();
  return (
    <Card className="overflow-hidden border-none bg-gradient-to-br from-primary to-primary/70 text-primary-foreground shadow-lg">
      <div className="p-5">
        <div className="text-xs/4 opacity-90">Total Balance</div>
        <div className="mt-1 text-4xl font-extrabold tracking-tight">{format(totals.balance)}</div>
        <div className="mt-4">
          <Tabs value={range} onValueChange={(v) => onRangeChange(v as Range)}>
            <TabsList className="grid grid-cols-3 bg-primary-foreground/15">
              <TabsTrigger value="week">Week</TabsTrigger>
              <TabsTrigger value="month">Month</TabsTrigger>
              <TabsTrigger value="all">All</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>
    </Card>
  );
}

function StatPill({ label, value, icon, positive }: { label: string; value: number; icon: React.ReactNode; positive?: boolean }) {
  const { format } = useCurrency();
  return (
    <div className="rounded-2xl border bg-card p-4">
      <div className="flex items-center gap-3">
        <div className={positive ? "text-emerald-600" : "text-rose-600"}>{icon}</div>
        <div>
          <div className="text-xs text-muted-foreground">{label}</div>
          <div className="text-lg font-semibold">{format(value)}</div>
        </div>
      </div>
    </div>
  );
}

function AddTransactionButton({ open, setOpen, onAdd }: { open: boolean; setOpen: (o: boolean) => void; onAdd: (t: { type: TransactionType; amount: number; category: string; note?: string; date: string }) => void }) {
  const [type, setType] = useState<TransactionType>("out");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("General");
  const [note, setNote] = useState("");

  const reset = () => {
    setType("out");
    setAmount("");
    setCategory("General");
    setNote("");
  };

  const submit = () => {
    const num = Number(amount);
    if (!isFinite(num) || num <= 0) return;
    const date = new Date().toISOString();
    onAdd({ type, amount: num, category, note: note || undefined, date });
    reset();
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2"><Plus className="h-4 w-4" /> Add</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Transaction</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <ToggleGroup type="single" value={type} onValueChange={(v) => v && setType(v as TransactionType)} className="grid grid-cols-2">
            <ToggleGroupItem value="in" className="data-[state=on]:bg-emerald-500/10 data-[state=on]:text-emerald-700">Cash In</ToggleGroupItem>
            <ToggleGroupItem value="out" className="data-[state=on]:bg-rose-500/10 data-[state=on]:text-rose-700">Cash Out</ToggleGroupItem>
          </ToggleGroup>
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">Amount</label>
            <Input inputMode="decimal" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ""))} />
          </div>
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">Category</label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger>
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="General">General</SelectItem>
                <SelectItem value="Food">Food</SelectItem>
                <SelectItem value="Transport">Transport</SelectItem>
                <SelectItem value="Bills">Bills</SelectItem>
                <SelectItem value="Salary">Salary</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">Note</label>
            <Input placeholder="Optional" value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          <Separator />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={submit}>Save</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}


function filterByRange(transactions: ReturnType<typeof useWallet>["transactions"], range: Range) {
  if (range === "all") return transactions;
  const now = new Date();
  const start = new Date(now);
  if (range === "week") {
    const day = start.getDay();
    const diff = (day === 0 ? -6 : 1) - day;
    start.setDate(start.getDate() + diff);
    start.setHours(0, 0, 0, 0);
  } else if (range === "month") {
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
  }
  return transactions.filter((t) => new Date(t.date) >= start);
}

function groupByDay(transactions: ReturnType<typeof useWallet>["transactions"]) {
  const map = new Map<string, typeof transactions>();
  for (const t of transactions) {
    const d = new Date(t.date);
    const key = d.toDateString();
    const arr = map.get(key) || [];
    arr.push(t);
    map.set(key, arr);
  }
  const groups = Array.from(map.entries()).sort(
    (a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime(),
  );
  return groups.map(([key, items]) => ({ label: dayLabel(new Date(key)), items }));
}

function dayLabel(date: Date) {
  const today = new Date();
  const yest = new Date();
  yest.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yest.toDateString()) return "Yesterday";
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: today.getFullYear() === date.getFullYear() ? undefined : "numeric" });
}
