import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type TransactionType = "in" | "out";
export type Transaction = {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  note?: string;
  date: string; // ISO string
};

export type Range = "all" | "month" | "week";

type WalletContextType = {
  transactions: Transaction[];
  addTransaction: (tx: Omit<Transaction, "id">) => void;
  deleteTransaction: (id: string) => void;
  clearAll: () => void;
  getTotals: (range: Range, now?: Date) => { balance: number; cashIn: number; cashOut: number };
};

const WalletContext = createContext<WalletContextType | null>(null);

const STORAGE_KEY = "wallet-state-v1";

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: Transaction[] = JSON.parse(raw);
        if (Array.isArray(parsed)) setTransactions(parsed);
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    } catch {}
  }, [transactions]);

  const addTransaction = useCallback((tx: Omit<Transaction, "id">) => {
    setTransactions((prev) => [{ id: crypto.randomUUID(), ...tx }, ...prev]);
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setTransactions([]);
  }, []);

  const getTotals = useCallback(
    (range: Range, now = new Date()) => {
      const start = new Date(now);
      if (range === "week") {
        const day = start.getDay();
        const diff = (day === 0 ? -6 : 1) - day; // start Monday
        start.setDate(start.getDate() + diff);
        start.setHours(0, 0, 0, 0);
      } else if (range === "month") {
        start.setDate(1);
        start.setHours(0, 0, 0, 0);
      } else {
        start.setTime(0);
      }

      let cashIn = 0;
      let cashOut = 0;
      for (const t of transactions) {
        const d = new Date(t.date);
        if (d >= start) {
          if (t.type === "in") cashIn += t.amount;
          else cashOut += t.amount;
        }
      }
      return { balance: cashIn - cashOut, cashIn, cashOut };
    },
    [transactions],
  );

  const value = useMemo(
    () => ({ transactions, addTransaction, deleteTransaction, clearAll, getTotals }),
    [transactions, addTransaction, deleteTransaction, clearAll, getTotals],
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used within WalletProvider");
  return ctx;
}
