import { useState, useRef, useEffect } from "react";
import { Globe, ChevronDown, Check } from "lucide-react";
import { useCurrency } from "@/contexts/CurrencyContext";
import { motion, AnimatePresence } from "framer-motion";

const CurrencySelector = () => {
  const { currency, setCurrency, availableCurrencies, country } = useCurrency();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-muted transition-colors"
        title="Change currency"
      >
        <Globe className="h-3.5 w-3.5 text-muted-foreground" />
        <span>{currency.code}</span>
        <ChevronDown className="h-3 w-3 text-muted-foreground" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.95 }}
            className="absolute top-full mt-1 right-0 w-56 max-h-72 overflow-y-auto rounded-xl border border-border bg-card shadow-xl z-50"
          >
            <div className="p-2">
              <p className="px-2 py-1 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                Detected: {country}
              </p>
              {availableCurrencies.map((c) => (
                <button
                  key={c.code}
                  onClick={() => { setCurrency(c.code); setOpen(false); }}
                  className={`w-full flex items-center gap-2 rounded-lg px-2 py-2 text-left text-sm transition-colors ${
                    c.code === currency.code ? "bg-primary/10 text-primary" : "text-foreground hover:bg-secondary"
                  }`}
                >
                  <span className="w-6 text-center font-medium">{c.symbol}</span>
                  <div className="flex-1">
                    <span className="font-medium">{c.code}</span>
                    <span className="ml-1 text-xs text-muted-foreground">{c.name}</span>
                  </div>
                  {c.code === currency.code && <Check className="h-3.5 w-3.5" />}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CurrencySelector;
