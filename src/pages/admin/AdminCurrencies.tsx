import { useState, useEffect } from "react";
import { Coins, Plus, Trash2, Save, Pencil, Globe, RefreshCw, Loader2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Currency {
  code: string;
  name: string;
  symbol: string;
  exchangeRate: string;
  active: boolean;
}

const DEFAULT_CURRENCIES: Currency[] = [
  { code: "USD", name: "US Dollar", symbol: "$", exchangeRate: "1.00", active: true },
  { code: "BDT", name: "Bangladeshi Taka", symbol: "৳", exchangeRate: "110.50", active: true },
  { code: "EUR", name: "Euro", symbol: "€", exchangeRate: "0.92", active: true },
  { code: "GBP", name: "British Pound", symbol: "£", exchangeRate: "0.79", active: true },
  { code: "INR", name: "Indian Rupee", symbol: "₹", exchangeRate: "83.25", active: true },
  { code: "AED", name: "UAE Dirham", symbol: "د.إ", exchangeRate: "3.67", active: true },
  { code: "SAR", name: "Saudi Riyal", symbol: "﷼", exchangeRate: "3.75", active: true },
  { code: "JPY", name: "Japanese Yen", symbol: "¥", exchangeRate: "149.50", active: true },
  { code: "CAD", name: "Canadian Dollar", symbol: "C$", exchangeRate: "1.36", active: true },
  { code: "AUD", name: "Australian Dollar", symbol: "A$", exchangeRate: "1.53", active: true },
];

const AdminCurrencies = () => {
  const [currencies, setCurrencies] = useState<Currency[]>(DEFAULT_CURRENCIES);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ code: "", name: "", symbol: "", exchangeRate: "1.00" });
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [defaultCurrency, setDefaultCurrency] = useState("USD");
  const [autoDetect, setAutoDetect] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.from("platform_settings").select("key, value").or("key.eq.currencies_list,key.eq.default_currency,key.eq.auto_detect_currency");
      if (data) {
        data.forEach((d: any) => {
          if (d.key === "currencies_list") {
            try { setCurrencies(JSON.parse(d.value)); } catch {}
          }
          if (d.key === "default_currency") setDefaultCurrency(d.value);
          if (d.key === "auto_detect_currency") setAutoDetect(d.value === "true");
        });
      }
      setLoading(false);
    };
    load();
  }, []);

  const saveSetting = async (key: string, value: string) => {
    const { data: existing } = await supabase.from("platform_settings").select("id").eq("key", key).maybeSingle();
    if (existing) {
      await supabase.from("platform_settings").update({ value }).eq("key", key);
    } else {
      await supabase.from("platform_settings").insert({ key, value });
    }
  };

  const handleSave = async () => {
    setSaving(true);
    await Promise.all([
      saveSetting("currencies_list", JSON.stringify(currencies)),
      saveSetting("default_currency", defaultCurrency),
      saveSetting("auto_detect_currency", String(autoDetect)),
    ]);
    setSaving(false);
    toast.success("Currency settings saved!");
  };

  const refreshRates = async () => {
    setRefreshing(true);
    try {
      const { data } = await supabase.functions.invoke("currency-detect", { body: { action: "rates", base: "USD" } });
      if (data?.rates) {
        setCurrencies(prev => prev.map(c => ({
          ...c,
          exchangeRate: data.rates[c.code] ? String(data.rates[c.code]) : c.exchangeRate,
        })));
        toast.success("Exchange rates updated from live data!");
      }
    } catch {
      toast.error("Failed to fetch rates");
    }
    setRefreshing(false);
  };

  const addCurrency = () => {
    if (!form.code || !form.name || !form.symbol) { toast.error("Fill all fields"); return; }
    if (editingCode) {
      setCurrencies(currencies.map(c => c.code === editingCode ? { ...c, ...form, active: c.active } : c));
      setEditingCode(null);
      toast.success("Currency updated!");
    } else {
      if (currencies.find(c => c.code === form.code)) { toast.error("Currency code exists"); return; }
      setCurrencies([...currencies, { ...form, active: true }]);
      toast.success("Currency added!");
    }
    setForm({ code: "", name: "", symbol: "", exchangeRate: "1.00" });
    setShowForm(false);
  };

  const editCurrency = (c: Currency) => {
    setForm({ code: c.code, name: c.name, symbol: c.symbol, exchangeRate: c.exchangeRate });
    setEditingCode(c.code);
    setShowForm(true);
  };

  const toggleActive = (code: string) => setCurrencies(currencies.map(c => c.code === code ? { ...c, active: !c.active } : c));
  const deleteCurrency = (code: string) => { setCurrencies(currencies.filter(c => c.code !== code)); toast.success("Deleted"); };

  if (loading) return <div className="flex h-40 items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Currency Management</h1>
          <p className="mt-1 text-sm text-muted-foreground">Configure currencies, exchange rates, and auto-detection</p>
        </div>
        <div className="flex gap-2">
          <button onClick={refreshRates} disabled={refreshing}
            className="flex items-center gap-2 rounded-lg bg-secondary px-4 py-2 text-sm font-medium text-foreground hover:bg-muted">
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} /> Refresh Rates
          </button>
          <button onClick={() => { setShowForm(!showForm); setEditingCode(null); setForm({ code: "", name: "", symbol: "", exchangeRate: "1.00" }); }}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
            <Plus className="h-4 w-4" /> Add Currency
          </button>
        </div>
      </div>

      {/* Settings */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-foreground">Auto Currency Detection</p>
              <p className="text-xs text-muted-foreground">Detect visitor's currency by IP location</p>
            </div>
            <Switch checked={autoDetect} onCheckedChange={setAutoDetect} />
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-foreground">Base Currency</p>
              <p className="text-xs text-muted-foreground">Default currency for transactions</p>
            </div>
            <select value={defaultCurrency} onChange={e => setDefaultCurrency(e.target.value)}
              className="rounded-lg border border-border bg-secondary px-4 py-2 text-sm text-foreground focus:outline-none">
              {currencies.filter(c => c.active).map(c => (
                <option key={c.code} value={c.code}>{c.code} - {c.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="mt-4 rounded-xl border border-primary/30 bg-card p-5">
          <h3 className="font-semibold text-foreground mb-3">{editingCode ? "Edit" : "New"} Currency</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="text-sm font-medium text-foreground">Code</label>
              <input value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} maxLength={3} disabled={!!editingCode}
                className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none disabled:opacity-50" placeholder="USD" />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Name</label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none" placeholder="US Dollar" />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Symbol</label>
              <input value={form.symbol} onChange={e => setForm({ ...form, symbol: e.target.value })} maxLength={5}
                className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none" placeholder="$" />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Rate (to USD)</label>
              <input type="number" step="0.01" value={form.exchangeRate} onChange={e => setForm({ ...form, exchangeRate: e.target.value })}
                className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none" />
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button onClick={addCurrency} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
              {editingCode ? "Update" : "Add"}
            </button>
            <button onClick={() => { setShowForm(false); setEditingCode(null); }} className="rounded-lg bg-secondary px-4 py-2 text-sm text-muted-foreground">Cancel</button>
          </div>
        </div>
      )}

      <div className="mt-6 space-y-3">
        {currencies.map(c => (
          <div key={c.code} className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20 text-lg font-bold text-primary">
                {c.symbol}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium text-foreground">{c.code}</p>
                  {c.code === defaultCurrency && <span className="rounded bg-primary/20 px-2 py-0.5 text-[10px] font-bold text-primary">DEFAULT</span>}
                </div>
                <p className="text-xs text-muted-foreground">{c.name} • Rate: {c.exchangeRate}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => toggleActive(c.code)}
                className={`rounded-full px-3 py-1 text-xs font-medium ${c.active ? "bg-green-500/20 text-green-500" : "bg-secondary text-muted-foreground"}`}>
                {c.active ? "Active" : "Inactive"}
              </button>
              <button onClick={() => editCurrency(c)} className="rounded-full bg-secondary p-2 text-muted-foreground hover:text-foreground">
                <Pencil className="h-3.5 w-3.5" />
              </button>
              {c.code !== defaultCurrency && (
                <button onClick={() => deleteCurrency(c.code)} className="rounded-full bg-destructive/20 p-2 text-destructive hover:bg-destructive/30">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <button onClick={handleSave} disabled={saving}
        className="mt-6 flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50">
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        Save All Settings
      </button>
    </div>
  );
};

export default AdminCurrencies;
