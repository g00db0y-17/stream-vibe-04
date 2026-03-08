import { useState } from "react";
import { Star, Search, UserCheck, XCircle } from "lucide-react";

const MOCK = [
  { id: "1", user: "john_doe", email: "john@email.com", plan: "Premium Pro", amount: 9.99, startDate: "2026-01-15", endDate: "2026-02-15", status: "active" },
  { id: "2", user: "jane_smith", email: "jane@email.com", plan: "Basic Pro", amount: 4.99, startDate: "2026-02-01", endDate: "2026-03-01", status: "active" },
  { id: "3", user: "mike_99", email: "mike@email.com", plan: "Annual Pro", amount: 49.99, startDate: "2025-06-10", endDate: "2026-06-10", status: "active" },
  { id: "4", user: "sara_k", email: "sara@email.com", plan: "Basic Pro", amount: 4.99, startDate: "2025-12-01", endDate: "2026-01-01", status: "expired" },
];

const AdminProSubscriptions = () => {
  const [search, setSearch] = useState("");
  const filtered = MOCK.filter(s => s.user.includes(search.toLowerCase()) || s.email.includes(search.toLowerCase()));

  const stats = {
    active: MOCK.filter(s => s.status === "active").length,
    revenue: MOCK.filter(s => s.status === "active").reduce((a, s) => a + s.amount, 0),
  };

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2"><Star className="h-6 w-6 text-primary" /> Pro Subscriptions</h1>
      <p className="mt-1 text-sm text-muted-foreground">View active premium subscriptions</p>

      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-4"><p className="text-xs text-muted-foreground">Total Subscribers</p><p className="text-2xl font-bold text-foreground mt-1">{MOCK.length}</p></div>
        <div className="rounded-xl border border-border bg-card p-4"><p className="text-xs text-muted-foreground">Active</p><p className="text-2xl font-bold text-emerald-400 mt-1">{stats.active}</p></div>
        <div className="rounded-xl border border-border bg-card p-4"><p className="text-xs text-muted-foreground">Monthly Revenue</p><p className="text-2xl font-bold text-primary mt-1">${stats.revenue.toFixed(2)}</p></div>
      </div>

      <div className="mt-5 flex items-center rounded-lg border border-border bg-secondary px-3">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search subscribers..." className="flex-1 bg-transparent px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none" />
      </div>

      <div className="mt-5 overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border bg-secondary/50">
            <th className="px-4 py-3 text-left font-semibold text-foreground">User</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Plan</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Amount</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Start</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">End</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Status</th>
          </tr></thead>
          <tbody>
            {filtered.map(s => (
              <tr key={s.id} className="border-b border-border last:border-0 hover:bg-secondary/30">
                <td className="px-4 py-3"><p className="font-medium text-foreground">{s.user}</p><p className="text-xs text-muted-foreground">{s.email}</p></td>
                <td className="px-4 py-3 text-foreground">{s.plan}</td>
                <td className="px-4 py-3 font-medium text-foreground">${s.amount}</td>
                <td className="px-4 py-3 text-muted-foreground">{s.startDate}</td>
                <td className="px-4 py-3 text-muted-foreground">{s.endDate}</td>
                <td className="px-4 py-3"><span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${s.status === "active" ? "bg-emerald-500/20 text-emerald-400" : "bg-muted text-muted-foreground"}`}>
                  {s.status === "active" ? <UserCheck className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}{s.status}
                </span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminProSubscriptions;
