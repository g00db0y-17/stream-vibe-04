import { useState } from "react";
import { Coins, Plus, Trash2, Save, Pencil } from "lucide-react";
import { toast } from "sonner";

interface Currency {
  id: string;
  code: string;
  name: string;
  symbol: string;
  exchangeRate: string;
  active: boolean;
}

const AdminCurrencies = () => {
  const [currencies, setCurrencies] = useState<Currency[]>([
    { id: "1", code: "USD", name: "US Dollar", symbol: "$", exchangeRate: "1.00", active: true },
    { id: "2", code: "BDT", name: "Bangladeshi Taka", symbol: "৳", exchangeRate: "110.50", active: true },
    { id: "3", code: "EUR", name: "Euro", symbol: "€", exchangeRate: "0.92", active: true },
    { id: "4", code: "GBP", name: "British Pound", symbol: "£", exchangeRate: "0.79", active: false },
    { id: "5", code: "INR", name: "Indian Rupee", symbol: "₹", exchangeRate: "83.25", active: true },
  ]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ code: "", name: "", symbol: "", exchangeRate: "1.00" });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [defaultCurrency, setDefaultCurrency] = useState("USD");

  const addCurrency = () => {
    if (!form.code || !form.name || !form.symbol) { toast.error("সব ফিল্ড পূরণ করুন"); return; }
    if (editingId) {
      setCurrencies(currencies.map((c) => (c.id === editingId ? { ...c, ...form } : c)));
      setEditingId(null);
      toast.success("Currency updated!");
    } else {
      setCurrencies([...currencies, { ...form, id: Date.now().toString(), active: true }]);
      toast.success("Currency added!");
    }
    setForm({ code: "", name: "", symbol: "", exchangeRate: "1.00" });
    setShowForm(false);
  };

  const editCurrency = (c: Currency) => {
    setForm({ code: c.code, name: c.name, symbol: c.symbol, exchangeRate: c.exchangeRate });
    setEditingId(c.id);
    setShowForm(true);
  };

  const toggleActive = (id: string) => setCurrencies(currencies.map((c) => (c.id === id ? { ...c, active: !c.active } : c)));
  const deleteCurrency = (id: string) => { setCurrencies(currencies.filter((c) => c.id !== id)); toast.success("Deleted"); };

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Manage Currencies</h1>
          <p className="mt-1 text-sm text-muted-foreground">Configure supported currencies and exchange rates</p>
        </div>
        <button onClick={() => { setShowForm(!showForm); setEditingId(null); setForm({ code: "", name: "", symbol: "", exchangeRate: "1.00" }); }}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
          <Plus className="h-4 w-4" /> Add Currency
        </button>
      </div>

      {/* Default Currency */}
      <div className="mt-4 rounded-xl border border-border bg-card p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-foreground">Default Currency</p>
            <p className="text-xs text-muted-foreground">Base currency for all transactions</p>
          </div>
          <select value={defaultCurrency} onChange={(e) => { setDefaultCurrency(e.target.value); toast.success("Default currency updated"); }}
            className="rounded-lg border border-border bg-secondary px-4 py-2 text-sm text-foreground focus:outline-none">
            {currencies.filter((c) => c.active).map((c) => (
              <option key={c.id} value={c.code}>{c.code} - {c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {showForm && (
        <div className="mt-4 rounded-xl border border-primary/30 bg-card p-5">
          <h3 className="font-semibold text-foreground mb-3">{editingId ? "Edit" : "New"} Currency</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="text-sm font-medium text-foreground">Code</label>
              <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} maxLength={3}
                className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none" placeholder="USD" />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Name</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none" placeholder="US Dollar" />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Symbol</label>
              <input value={form.symbol} onChange={(e) => setForm({ ...form, symbol: e.target.value })} maxLength={3}
                className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none" placeholder="$" />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Exchange Rate (to USD)</label>
              <input type="number" step="0.01" value={form.exchangeRate} onChange={(e) => setForm({ ...form, exchangeRate: e.target.value })}
                className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none" />
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button onClick={addCurrency} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
              {editingId ? "Update" : "Add"}
            </button>
            <button onClick={() => { setShowForm(false); setEditingId(null); }} className="rounded-lg bg-secondary px-4 py-2 text-sm text-muted-foreground">Cancel</button>
          </div>
        </div>
      )}

      <div className="mt-6 space-y-3">
        {currencies.map((c) => (
          <div key={c.id} className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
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
              <button onClick={() => toggleActive(c.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium ${c.active ? "bg-green-500/20 text-green-500" : "bg-secondary text-muted-foreground"}`}>
                {c.active ? "Active" : "Inactive"}
              </button>
              <button onClick={() => editCurrency(c)} className="rounded-full bg-secondary p-2 text-muted-foreground hover:text-foreground">
                <Pencil className="h-3.5 w-3.5" />
              </button>
              {c.code !== defaultCurrency && (
                <button onClick={() => deleteCurrency(c.id)} className="rounded-full bg-destructive/20 p-2 text-destructive hover:bg-destructive/30">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminCurrencies;
