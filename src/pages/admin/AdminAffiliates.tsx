import { useState } from "react";
import { Users, Save, Plus, Trash2, DollarSign, Link2, BarChart3 } from "lucide-react";
import { toast } from "sonner";

const AdminAffiliates = () => {
  const [config, setConfig] = useState({
    enabled: true,
    commissionPercent: "10",
    cookieDuration: "30",
    minPayout: "20",
    payoutMethod: "same_as_user",
    allowSelfReferral: false,
    requireApproval: true,
    maxReferrals: "0",
  });
  const [saving, setSaving] = useState(false);

  const [affiliates] = useState([
    { id: "1", name: "Creator One", referrals: 45, earnings: 125.50, status: "active" },
    { id: "2", name: "Creator Two", referrals: 23, earnings: 67.80, status: "active" },
    { id: "3", name: "Creator Three", referrals: 8, earnings: 22.00, status: "pending" },
  ]);

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => { setSaving(false); toast.success("Affiliate settings saved!"); }, 500);
  };

  const Toggle = ({ label, description, checked, onChange }: any) => (
    <div className="flex items-center justify-between border-b border-border py-4">
      <div><p className="text-sm font-bold text-foreground">{label}</p><p className="text-xs text-muted-foreground">{description}</p></div>
      <button onClick={onChange} className={`relative h-7 w-12 rounded-full transition-colors ${checked ? "bg-primary" : "bg-destructive"}`}>
        <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${checked ? "left-[22px]" : "left-0.5"}`} />
      </button>
    </div>
  );

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Affiliates Settings</h1>
      <p className="mt-1 text-sm text-muted-foreground">Configure affiliate program, referral commissions and tracking</p>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4"><p className="text-2xl font-bold text-primary">{affiliates.length}</p><p className="text-xs text-muted-foreground">Affiliates</p></div>
        <div className="rounded-xl border border-border bg-card p-4"><p className="text-2xl font-bold text-green-500">{affiliates.reduce((s, a) => s + a.referrals, 0)}</p><p className="text-xs text-muted-foreground">Referrals</p></div>
        <div className="rounded-xl border border-border bg-card p-4"><p className="text-2xl font-bold text-foreground">${affiliates.reduce((s, a) => s + a.earnings, 0).toFixed(2)}</p><p className="text-xs text-muted-foreground">Total Paid</p></div>
        <div className="rounded-xl border border-border bg-card p-4"><p className="text-2xl font-bold text-yellow-500">{affiliates.filter((a) => a.status === "pending").length}</p><p className="text-xs text-muted-foreground">Pending</p></div>
      </div>

      <div className="mt-6 space-y-6">
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="font-heading text-lg font-semibold text-foreground mb-4">Program Settings</h2>
          <Toggle label="Enable Affiliate Program" description="Allow users to earn through referrals" checked={config.enabled} onChange={() => setConfig({ ...config, enabled: !config.enabled })} />
          <Toggle label="Require Approval" description="Manually approve affiliate applications" checked={config.requireApproval} onChange={() => setConfig({ ...config, requireApproval: !config.requireApproval })} />
          <Toggle label="Allow Self-Referral" description="Allow users to refer themselves" checked={config.allowSelfReferral} onChange={() => setConfig({ ...config, allowSelfReferral: !config.allowSelfReferral })} />
          <div className="grid gap-4 sm:grid-cols-2 mt-4">
            {[
              { label: "Commission (%)", key: "commissionPercent" },
              { label: "Cookie Duration (days)", key: "cookieDuration" },
              { label: "Min Payout ($)", key: "minPayout" },
              { label: "Max Referrals (0=unlimited)", key: "maxReferrals" },
            ].map((f) => (
              <div key={f.key}>
                <label className="text-sm font-medium text-foreground">{f.label}</label>
                <input type="number" value={(config as any)[f.key]} onChange={(e) => setConfig({ ...config, [f.key]: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="font-heading text-lg font-semibold text-foreground mb-4">Active Affiliates</h2>
          <div className="space-y-3">
            {affiliates.map((a) => (
              <div key={a.id} className="flex items-center justify-between rounded-lg border border-border bg-secondary p-3">
                <div className="flex items-center gap-3">
                  <Users className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium text-foreground">{a.name}</p>
                    <p className="text-xs text-muted-foreground">{a.referrals} referrals • ${a.earnings.toFixed(2)} earned</p>
                  </div>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${a.status === "active" ? "bg-green-500/20 text-green-500" : "bg-yellow-500/20 text-yellow-500"}`}>{a.status}</span>
              </div>
            ))}
          </div>
        </div>

        <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50">
          <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
};

export default AdminAffiliates;
