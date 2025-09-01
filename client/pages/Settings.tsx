import { useCurrency, type CurrencyCode } from "@/hooks/useCurrency";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Settings() {
  const { currency, setCurrency } = useCurrency();
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold tracking-tight">Settings</h1>
      <Card className="p-4 space-y-3">
        <div className="text-sm font-medium">Currency</div>
        <Select value={currency} onValueChange={(v) => setCurrency(v as CurrencyCode)}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Select" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="USD">USD ($)</SelectItem>
            <SelectItem value="BDT">BDT (৳)</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">All amounts will use the selected currency symbol.</p>
      </Card>
      <Card className="p-4">
        <p className="text-sm text-muted-foreground">Your data is stored on this device. For cloud backup/sync, please connect a database (Neon or Supabase) and we’ll enable syncing.</p>
      </Card>
    </div>
  );
}
