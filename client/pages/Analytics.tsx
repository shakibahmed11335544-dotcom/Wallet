import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useWallet, type Range } from "@/hooks/useWallet";
import { useCurrency } from "@/hooks/useCurrency";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";

export default function Analytics() {
  const { transactions, getTotals } = useWallet();
  const { format } = useCurrency();
  const [range, setRange] = useState<Range>("month");

  const totals = getTotals(range);
  const series = useMemo(() => buildSeries(transactions, range), [transactions, range]);
  const { inByCat, outByCat } = useMemo(() => buildCategoryData(transactions, range), [transactions, range]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold tracking-tight">Analytics</h1>
        <Tabs value={range} onValueChange={(v) => setRange(v as Range)}>
          <TabsList className="grid grid-cols-3">
            <TabsTrigger value="week">Week</TabsTrigger>
            <TabsTrigger value="month">Month</TabsTrigger>
            <TabsTrigger value="all">All</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Summary title="Balance" value={format(totals.balance)} />
        <Summary title="Cash In" value={format(totals.cashIn)} positive />
        <Summary title="Cash Out" value={format(totals.cashOut)} negative />
      </div>

      <Card className="p-4">
        <div className="mb-2 text-sm font-medium">Cash Flow</div>
        <ChartContainer
          config={{ in: { color: "hsl(142 76% 36%)" }, out: { color: "hsl(0 84% 60%)" } }}
          className="w-full h-64"
        >
          <AreaChart data={series} margin={{ left: 12, right: 12, top: 8 }}>
            <defs>
              <linearGradient id="gIn" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-in)" stopOpacity={0.6} />
                <stop offset="95%" stopColor="var(--color-in)" stopOpacity={0.05} />
              </linearGradient>
              <linearGradient id="gOut" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-out)" stopOpacity={0.6} />
                <stop offset="95%" stopColor="var(--color-out)" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="label" tickLine={false} axisLine={false} />
            <YAxis tickLine={false} axisLine={false} tickFormatter={(v) => format(v)} width={64} />
            <Area type="monotone" dataKey="in" stroke="var(--color-in)" fill="url(#gIn)" strokeWidth={2} />
            <Area type="monotone" dataKey="out" stroke="var(--color-out)" fill="url(#gOut)" strokeWidth={2} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Legend />
          </AreaChart>
        </ChartContainer>
      </Card>

      <Card className="p-4">
        <div className="mb-3 text-sm font-medium">By Category</div>
        <Tabs defaultValue="out" className="w-full">
          <TabsList className="mb-4 grid w-[260px] grid-cols-2">
            <TabsTrigger value="out">Cash Out</TabsTrigger>
            <TabsTrigger value="in">Cash In</TabsTrigger>
          </TabsList>
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="sm:col-span-1">
              <PieSection data={outByCat} color="hsl(0 84% 60%)" format={format} />
            </div>
            <div className="sm:col-span-1">
              <PieSection data={inByCat} color="hsl(142 76% 36%)" format={format} />
            </div>
          </div>
        </Tabs>
      </Card>
    </div>
  );
}

function Summary({ title, value, positive, negative }: { title: string; value: string; positive?: boolean; negative?: boolean }) {
  return (
    <Card className="p-4">
      <div className="text-xs text-muted-foreground">{title}</div>
      <div className={"mt-1 text-lg font-semibold " + (positive ? "text-emerald-600" : negative ? "text-rose-600" : "")}>{value}</div>
    </Card>
  );
}

function buildSeries(transactions: ReturnType<typeof useWallet>["transactions"], range: Range) {
  const now = new Date();
  const start = getStart(range, now);
  const days: { label: string; date: string; in: number; out: number }[] = [];
  const cursor = new Date(start);
  while (cursor <= now) {
    days.push({ label: labelFor(cursor, range), date: cursor.toDateString(), in: 0, out: 0 });
    cursor.setDate(cursor.getDate() + 1);
  }
  const map = new Map(days.map((d) => [d.date, d]));
  for (const t of transactions) {
    const d = new Date(t.date);
    if (d < start) continue;
    const key = d.toDateString();
    const row = map.get(key);
    if (!row) continue;
    if (t.type === "in") row.in += t.amount; else row.out += t.amount;
  }
  return days;
}

function buildCategoryData(transactions: ReturnType<typeof useWallet>["transactions"], range: Range) {
  const start = getStart(range);
  const inMap = new Map<string, number>();
  const outMap = new Map<string, number>();
  for (const t of transactions) {
    const d = new Date(t.date);
    if (d < start) continue;
    const map = t.type === "in" ? inMap : outMap;
    map.set(t.category, (map.get(t.category) || 0) + t.amount);
  }
  const toArr = (m: Map<string, number>) => Array.from(m.entries()).map(([name, value]) => ({ name, value }));
  return { inByCat: toArr(inMap), outByCat: toArr(outMap) };
}

function getStart(range: Range, now = new Date()) {
  const start = new Date(now);
  if (range === "week") {
    const day = start.getDay();
    const diff = (day === 0 ? -6 : 1) - day;
    start.setDate(start.getDate() + diff);
    start.setHours(0, 0, 0, 0);
  } else if (range === "month") {
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
  } else {
    start.setTime(0);
  }
  return start;
}

function labelFor(date: Date, range: Range) {
  if (range === "week") return date.toLocaleDateString(undefined, { weekday: "short" });
  if (range === "month") return date.toLocaleDateString(undefined, { day: "2-digit" });
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function PieSection({ data, color, format }: { data: { name: string; value: number }[]; color: string; format: (v: number) => string }) {
  const total = data.reduce((a, b) => a + b.value, 0);
  return (
    <div className="flex items-center gap-6">
      <div className="h-56 w-56">
        <PieChart width={224} height={224}>
          <Pie
            data={data}
            cx={112}
            cy={112}
            innerRadius={60}
            outerRadius={100}
            dataKey="value"
            stroke={color}
            fill={color}
          />
        </PieChart>
      </div>
      <div className="space-y-2">
        <div className="text-sm text-muted-foreground">Total</div>
        <div className="text-xl font-semibold">{format(total)}</div>
        <ul className="mt-2 space-y-1 text-sm">
          {data.length === 0 ? (
            <li className="text-muted-foreground">No data</li>
          ) : (
            data.map((d) => (
              <li key={d.name} className="flex items-center justify-between gap-6">
                <span>{d.name}</span>
                <span className="tabular-nums">{format(d.value)}</span>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
