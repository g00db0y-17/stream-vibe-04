import { useState, useEffect } from "react";
import { CreditCard, Save, Wallet, Building2, Smartphone } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const AdminPaymentConfig = () => {
  const [saving, setSaving] = useState(false);
  const [config, setConfig] = useState({
    bkashEnabled: true,
    nagadEnabled: true,
    bankTransferEnabled: true,
    paypalEnabled: false,
    binanceEnabled: false,
    minWithdrawAmount: "10",
    maxWithdrawAmount: "5000",
    withdrawFeePercent: "2",
    withdrawProcessingDays: "3",
    autoPayout: false,
    payoutSchedule: "weekly",
    bkashMerchantNumber: "",
    nagadMerchantNumber: "",
    bankName: "",
    bankAccountNumber: "",
    bankRoutingNumber: "",
    paypalEmail: "freelancerrafi44@gmail.com",
    binancePayId: "",
  });

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.from("platform_settings").select("*").like("key", "payment_%");
      if (data) {
        const updates: any = {};
        data.forEach((s) => {
          const k = s.key.replace("payment_", "");
          if (k in config) {
            updates[k] = s.value === "true" ? true : s.value === "false" ? false : s.value;
          }
        });
        if (Object.keys(updates).length) setConfig((prev) => ({ ...prev, ...updates }));
      }
    };
    load();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    const entries = Object.entries(config).map(([key, value]) => ({
      key: `payment_${key}`,
      value: String(value),
    }));
    for (const entry of entries) {
      await supabase.from("platform_settings").upsert(entry as any, { onConflict: "key" });
    }
    toast.success("Payment configuration saved!");
    setSaving(false);
  };

  const Toggle = ({ label, description, checked, onChange }: any) => (
    <div className="flex items-center justify-between border-b border-border py-4">
      <div>
        <p className="text-sm font-bold text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <button onClick={onChange} className={`relative h-7 w-12 rounded-full transition-colors ${checked ? "bg-primary" : "bg-destructive"}`}>
        <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${checked ? "left-[22px]" : "left-0.5"}`} />
      </button>
    </div>
  );

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Payment Configuration</h1>
      <p className="mt-1 text-sm text-muted-foreground">Configure payment methods, gateways, and payout settings</p>

      <div className="mt-6 space-y-6">
        {/* Payment Methods */}
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Wallet className="h-5 w-5 text-primary" />
            <h2 className="font-heading text-lg font-semibold text-foreground">Payment Methods</h2>
          </div>
          <Toggle label="bKash" description="Enable bKash mobile payment" checked={config.bkashEnabled} onChange={() => setConfig({ ...config, bkashEnabled: !config.bkashEnabled })} />
          <Toggle label="Nagad" description="Enable Nagad mobile payment" checked={config.nagadEnabled} onChange={() => setConfig({ ...config, nagadEnabled: !config.nagadEnabled })} />
          <Toggle label="Bank Transfer" description="Enable bank transfer payments" checked={config.bankTransferEnabled} onChange={() => setConfig({ ...config, bankTransferEnabled: !config.bankTransferEnabled })} />
          <Toggle label="PayPal" description="Enable PayPal payments" checked={config.paypalEnabled} onChange={() => setConfig({ ...config, paypalEnabled: !config.paypalEnabled })} />
          <Toggle label="Binance Pay" description="Enable Binance cryptocurrency payments" checked={config.binanceEnabled} onChange={() => setConfig({ ...config, binanceEnabled: !config.binanceEnabled })} />
        </div>

        {/* Withdrawal Settings */}
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <CreditCard className="h-5 w-5 text-primary" />
            <h2 className="font-heading text-lg font-semibold text-foreground">Withdrawal Settings</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { label: "Minimum Withdraw ($)", key: "minWithdrawAmount" },
              { label: "Maximum Withdraw ($)", key: "maxWithdrawAmount" },
              { label: "Withdraw Fee (%)", key: "withdrawFeePercent" },
              { label: "Processing Days", key: "withdrawProcessingDays" },
            ].map((f) => (
              <div key={f.key}>
                <label className="text-sm font-medium text-foreground">{f.label}</label>
                <input
                  type="number"
                  value={(config as any)[f.key]}
                  onChange={(e) => setConfig({ ...config, [f.key]: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
            ))}
          </div>
          <div className="mt-4">
            <Toggle label="Auto Payout" description="Automatically process payouts on schedule" checked={config.autoPayout} onChange={() => setConfig({ ...config, autoPayout: !config.autoPayout })} />
            {config.autoPayout && (
              <div className="mt-3">
                <label className="text-sm font-medium text-foreground">Payout Schedule</label>
                <select
                  value={config.payoutSchedule}
                  onChange={(e) => setConfig({ ...config, payoutSchedule: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="biweekly">Bi-Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Merchant Details */}
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Building2 className="h-5 w-5 text-primary" />
            <h2 className="font-heading text-lg font-semibold text-foreground">Merchant Details</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { label: "bKash Merchant Number", key: "bkashMerchantNumber" },
              { label: "Nagad Merchant Number", key: "nagadMerchantNumber" },
              { label: "Bank Name", key: "bankName" },
              { label: "Bank Account Number", key: "bankAccountNumber" },
              { label: "Bank Routing Number", key: "bankRoutingNumber" },
              { label: "PayPal Email", key: "paypalEmail" },
              { label: "Binance Pay ID", key: "binancePayId" },
            ].map((f) => (
              <div key={f.key}>
                <label className="text-sm font-medium text-foreground">{f.label}</label>
                <input
                  value={(config as any)[f.key]}
                  onChange={(e) => setConfig({ ...config, [f.key]: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder={`Enter ${f.label.toLowerCase()}`}
                />
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
        >
          <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
};

export default AdminPaymentConfig;
