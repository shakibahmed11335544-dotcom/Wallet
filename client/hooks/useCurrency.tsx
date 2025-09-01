import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type CurrencyCode = "USD" | "BDT";

type CurrencyContextType = {
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  format: (value: number) => string;
};

const CurrencyContext = createContext<CurrencyContextType | null>(null);
const STORAGE_KEY = "wallet-currency-v1";
const SYMBOLS: Record<CurrencyCode, string> = { USD: "$", BDT: "৳" };

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>("BDT");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as CurrencyCode | null;
    if (saved === "USD" || saved === "BDT") setCurrencyState(saved);
  }, []);

  const setCurrency = (c: CurrencyCode) => {
    setCurrencyState(c);
    try {
      localStorage.setItem(STORAGE_KEY, c);
    } catch {}
  };

  const format = (value: number) =>
    `${SYMBOLS[currency]}${new Intl.NumberFormat(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value)}`;

  const value = useMemo(() => ({ currency, setCurrency, format }), [currency]);
  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used within CurrencyProvider");
  return ctx;
}
