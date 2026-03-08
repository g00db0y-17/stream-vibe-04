import { useState } from "react";
import { Key, Plus, Copy, Trash2, Eye, EyeOff, Shield } from "lucide-react";
import { toast } from "sonner";

const MOCK = [
  { id: "1", name: "Mobile App", key: "sk_live_abc123def456", created: "2026-01-10", lastUsed: "2026-03-07", status: "active" },
  { id: "2", name: "Third Party Integration", key: "sk_live_xyz789ghi012", created: "2026-02-15", lastUsed: "2026-03-05", status: "active" },
  { id: "3", name: "Legacy App", key: "sk_live_old456key789", created: "2025-06-01", lastUsed: "2025-12-20", status: "revoked" },
];

const AdminAPIKeys = () => {
  const [keys, setKeys] = useState(MOCK);
  const [visible, setVisible] = useState<Set<string>>(new Set());

  const toggleVisible = (id: string) => setVisible(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const copyKey = (key: string) => { navigator.clipboard.writeText(key); toast.success("API key copied!"); };

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2"><Key className="h-6 w-6 text-primary" /> API Access Keys</h1>
          <p className="mt-1 text-sm text-muted-foreground">Generate, manage and revoke API access keys</p>
        </div>
        <button onClick={() => { setKeys(p => [...p, { id: String(Date.now()), name: "New Key", key: `sk_live_${Math.random().toString(36).slice(2, 14)}`, created: new Date().toISOString().split("T")[0], lastUsed: "Never", status: "active" }]); toast.success("New API key generated!"); }} className="flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"><Plus className="h-4 w-4" /> Generate Key</button>
      </div>

      <div className="mt-3 flex items-center gap-2 rounded-lg bg-amber-500/10 p-3">
        <Shield className="h-4 w-4 text-amber-400 shrink-0" />
        <p className="text-xs text-amber-400">Keep your API keys secure. Never share them in public repositories or client-side code.</p>
      </div>

      <div className="mt-5 space-y-3">
        {keys.map(k => (
          <div key={k.id} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-foreground text-sm">{k.name}</p>
                <div className="flex items-center gap-2 mt-1">
                  <code className="rounded bg-secondary px-2 py-0.5 font-mono text-xs text-muted-foreground">{visible.has(k.id) ? k.key : "sk_live_•••••••••••••"}</code>
                  <button onClick={() => toggleVisible(k.id)} className="text-muted-foreground hover:text-foreground">{visible.has(k.id) ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}</button>
                  <button onClick={() => copyKey(k.key)} className="text-muted-foreground hover:text-foreground"><Copy className="h-3.5 w-3.5" /></button>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${k.status === "active" ? "bg-emerald-500/20 text-emerald-400" : "bg-muted text-muted-foreground"}`}>{k.status}</span>
                {k.status === "active" && <button onClick={() => { setKeys(p => p.map(x => x.id === k.id ? { ...x, status: "revoked" } : x)); toast.success("Key revoked"); }} className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/20 hover:text-destructive"><Trash2 className="h-4 w-4" /></button>}
              </div>
            </div>
            <div className="mt-2 flex gap-4 text-[10px] text-muted-foreground">
              <span>Created: {k.created}</span><span>Last used: {k.lastUsed}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminAPIKeys;
