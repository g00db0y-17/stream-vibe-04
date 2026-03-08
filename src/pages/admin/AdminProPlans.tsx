import { useState } from "react";
import { Star, Plus, Edit2, Trash2, Save, Check } from "lucide-react";
import { toast } from "sonner";

const PLANS = [
  { id: "1", name: "Basic Pro", price: 4.99, period: "month", features: ["Ad-free viewing", "HD quality", "Download videos"], active: true, subscribers: 120 },
  { id: "2", name: "Premium Pro", price: 9.99, period: "month", features: ["All Basic features", "4K quality", "Exclusive content", "Early access"], active: true, subscribers: 65 },
  { id: "3", name: "Annual Pro", price: 49.99, period: "year", features: ["All Premium features", "Priority support", "Creator tools"], active: true, subscribers: 40 },
];

const AdminProPlans = () => {
  const [plans, setPlans] = useState(PLANS);
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState("");

  const addPlan = () => {
    if (!newName.trim() || !newPrice) return;
    setPlans(prev => [...prev, { id: String(Date.now()), name: newName, price: Number(newPrice), period: "month", features: [], active: true, subscribers: 0 }]);
    setNewName(""); setNewPrice(""); setShowAdd(false);
    toast.success("Plan created!");
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2"><Star className="h-6 w-6 text-primary" /> Pro Plans</h1>
          <p className="mt-1 text-sm text-muted-foreground">Configure premium subscription plans</p>
        </div>
        <button onClick={() => setShowAdd(!showAdd)} className="flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"><Plus className="h-4 w-4" /> Add Plan</button>
      </div>

      {showAdd && (
        <div className="mt-4 flex gap-3 rounded-xl border border-border bg-card p-4">
          <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Plan name" className="flex-1 rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
          <input value={newPrice} onChange={e => setNewPrice(e.target.value)} type="number" placeholder="Price" className="w-28 rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
          <button onClick={addPlan} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"><Save className="h-4 w-4" /></button>
        </div>
      )}

      <div className="mt-6 grid gap-5 md:grid-cols-3">
        {plans.map(p => (
          <div key={p.id} className="rounded-xl border border-border bg-card p-6 relative">
            {p.name.includes("Premium") && <div className="absolute -top-2.5 left-4 rounded-full bg-primary px-3 py-0.5 text-[10px] font-bold text-primary-foreground uppercase">Popular</div>}
            <h3 className="font-heading text-lg font-bold text-foreground">{p.name}</h3>
            <div className="mt-2"><span className="text-3xl font-bold text-foreground">${p.price}</span><span className="text-sm text-muted-foreground">/{p.period}</span></div>
            <p className="mt-2 text-xs text-muted-foreground">{p.subscribers} active subscribers</p>
            <ul className="mt-4 space-y-2">
              {p.features.map((f, i) => <li key={i} className="flex items-center gap-2 text-sm text-foreground"><Check className="h-4 w-4 text-emerald-400" />{f}</li>)}
            </ul>
            <div className="mt-4 flex gap-2">
              <button className="flex-1 rounded-lg bg-secondary py-2 text-sm font-medium text-foreground hover:bg-muted"><Edit2 className="h-3.5 w-3.5 inline mr-1" />Edit</button>
              <button onClick={() => { setPlans(prev => prev.filter(x => x.id !== p.id)); toast.success("Deleted"); }} className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive hover:bg-destructive/20"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminProPlans;
