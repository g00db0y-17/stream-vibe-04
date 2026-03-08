import { useState, useEffect } from "react";
import { Wallet, CreditCard, MapPin, Clock, Plus, DollarSign, ArrowUpRight, ArrowDownLeft, Loader2, Save, Trash2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const PAYMENT_ICONS: Record<string, string> = {
  bkash: "🟪",
  nagad: "🟧",
  paypal: "🔵",
  binance: "🟡",
  stripe: "💳",
  bank: "🏦",
};

const StudioBilling = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<any>(null);

  // Billing address
  const [billingName, setBillingName] = useState("");
  const [billingAddress, setBillingAddress] = useState("");
  const [billingCity, setBillingCity] = useState("");
  const [billingCountry, setBillingCountry] = useState("");
  const [billingZip, setBillingZip] = useState("");

  // Payment methods from profile
  const [bkash, setBkash] = useState("");
  const [nagad, setNagad] = useState("");
  const [paypal, setPaypal] = useState("");
  const [binance, setBindance] = useState("");
  const [bankName, setBankName] = useState("");
  const [bankAccount, setBankAccount] = useState("");
  const [bankRouting, setBankRouting] = useState("");
  const [bankBranch, setBankBranch] = useState("");
  const [bankAccountName, setBankAccountName] = useState("");

  // Transactions
  const [transactions, setTransactions] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      // Load profile
      const { data: p } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (p) {
        setProfile(p);
        setBillingName(p.display_name || "");
        setBkash(p.bkash_number || "");
        setNagad(p.nagad_number || "");
        setPaypal(p.paypal_email || "");
        setBindance(p.binance_id || "");
        setBankName(p.bank_name || "");
        setBankAccount(p.bank_account_number || "");
        setBankRouting(p.bank_routing_number || "");
        setBankBranch(p.bank_branch || "");
        setBankAccountName(p.bank_account_name || "");
      }

      // Load transactions (payments)
      const { data: txns } = await supabase
        .from("payments")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50);

      setTransactions(txns || []);
      setLoading(false);
    };
    load();
  }, [user]);

  const handleSaveBilling = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        display_name: billingName.trim() || undefined,
        bkash_number: bkash.trim() || null,
        nagad_number: nagad.trim() || null,
        paypal_email: paypal.trim() || null,
        binance_id: binance.trim() || null,
        bank_name: bankName.trim() || null,
        bank_account_number: bankAccount.trim() || null,
        bank_routing_number: bankRouting.trim() || null,
        bank_branch: bankBranch.trim() || null,
        bank_account_name: bankAccountName.trim() || null,
      })
      .eq("user_id", user.id);

    setSaving(false);
    if (error) {
      toast.error("Failed to save billing info");
    } else {
      toast.success("Billing information saved!");
    }
  };

  // Wallet balance from monetization earnings
  const [walletBalance, setWalletBalance] = useState(0);
  useEffect(() => {
    if (!user) return;
    const loadWallet = async () => {
      const { data } = await supabase
        .from("monetization")
        .select("total_earnings")
        .eq("user_id", user.id)
        .maybeSingle();
      if (data) setWalletBalance(Number(data.total_earnings) || 0);
    };
    loadWallet();
  }, [user]);

  const savedMethods = [
    bkash && { type: "bkash", label: "bKash", value: bkash },
    nagad && { type: "nagad", label: "Nagad", value: nagad },
    paypal && { type: "paypal", label: "PayPal", value: paypal },
    binance && { type: "binance", label: "Binance", value: binance },
    bankAccount && { type: "bank", label: bankName || "Bank", value: `****${bankAccount.slice(-4)}` },
  ].filter(Boolean) as { type: string; label: string; value: string }[];

  if (loading) {
    return (
      <div className="flex h-40 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Billing & Wallet</h1>
      <p className="mt-1 text-sm text-muted-foreground">Manage your billing information, payment methods, and wallet</p>

      {/* Wallet Overview */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-primary/30 bg-primary/5 p-5">
          <div className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-primary" />
            <p className="text-sm text-muted-foreground">Wallet Balance</p>
          </div>
          <p className="mt-2 text-3xl font-bold text-foreground">${walletBalance.toFixed(2)}</p>
          <p className="mt-1 text-xs text-muted-foreground">Available for withdrawal</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2">
            <ArrowDownLeft className="h-5 w-5 text-green-500" />
            <p className="text-sm text-muted-foreground">Total Deposits</p>
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">
            ${transactions.filter(t => t.status === "completed").reduce((s, t) => s + Number(t.amount), 0).toFixed(2)}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-primary" />
            <p className="text-sm text-muted-foreground">Payment Methods</p>
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">{savedMethods.length}</p>
          <p className="mt-1 text-xs text-muted-foreground">saved methods</p>
        </div>
      </div>

      <Tabs defaultValue="billing" className="mt-6">
        <TabsList className="bg-secondary">
          <TabsTrigger value="billing">Billing Address</TabsTrigger>
          <TabsTrigger value="methods">Payment Methods</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="wallet">Wallet</TabsTrigger>
        </TabsList>

        {/* Billing Address Tab */}
        <TabsContent value="billing" className="mt-4">
          <div className="rounded-xl border border-border bg-card p-5 space-y-4">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              <h3 className="font-semibold text-foreground">Billing Information</h3>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-muted-foreground">Full Name</label>
                <input
                  value={billingName}
                  onChange={(e) => setBillingName(e.target.value)}
                  placeholder="Your full name"
                  maxLength={100}
                  className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Country</label>
                <input
                  value={billingCountry}
                  onChange={(e) => setBillingCountry(e.target.value)}
                  placeholder="Bangladesh"
                  maxLength={100}
                  className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Street Address</label>
              <input
                value={billingAddress}
                onChange={(e) => setBillingAddress(e.target.value)}
                placeholder="123 Main Street"
                maxLength={255}
                className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-muted-foreground">City</label>
                <input
                  value={billingCity}
                  onChange={(e) => setBillingCity(e.target.value)}
                  placeholder="Dhaka"
                  maxLength={100}
                  className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">ZIP / Postal Code</label>
                <input
                  value={billingZip}
                  onChange={(e) => setBillingZip(e.target.value)}
                  placeholder="1205"
                  maxLength={20}
                  className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>
            <button
              onClick={handleSaveBilling}
              disabled={saving}
              className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Billing Info
            </button>
          </div>
        </TabsContent>

        {/* Payment Methods Tab */}
        <TabsContent value="methods" className="mt-4 space-y-4">
          {/* Saved Methods */}
          {savedMethods.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-foreground">Saved Payment Methods</h3>
              {savedMethods.map((m) => (
                <div key={m.type} className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{PAYMENT_ICONS[m.type]}</span>
                    <div>
                      <p className="text-sm font-medium text-foreground">{m.label}</p>
                      <p className="text-xs text-muted-foreground">{m.value}</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-green-500/10 px-2.5 py-1 text-xs font-medium text-green-500">Active</span>
                </div>
              ))}
            </div>
          )}

          {/* Edit All Methods */}
          <div className="rounded-xl border border-border bg-card p-5 space-y-4">
            <h3 className="font-semibold text-foreground">Add / Edit Payment Methods</h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <span>🟪</span> bKash Number
                </label>
                <input value={bkash} onChange={(e) => setBkash(e.target.value)} placeholder="01XXXXXXXXX" maxLength={15}
                  className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <span>🟧</span> Nagad Number
                </label>
                <input value={nagad} onChange={(e) => setNagad(e.target.value)} placeholder="01XXXXXXXXX" maxLength={15}
                  className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <span>🔵</span> PayPal Email
                </label>
                <input value={paypal} onChange={(e) => setPaypal(e.target.value)} placeholder="email@paypal.com" maxLength={255}
                  className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <span>🟡</span> Binance ID
                </label>
                <input value={binance} onChange={(e) => setBindance(e.target.value)} placeholder="Binance Pay ID" maxLength={100}
                  className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
              </div>
            </div>

            <div className="border-t border-border pt-4">
              <h4 className="text-sm font-medium text-foreground mb-3">🏦 Bank Account</h4>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs text-muted-foreground">Bank Name</label>
                  <input value={bankName} onChange={(e) => setBankName(e.target.value)} placeholder="Bank name" maxLength={100}
                    className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">Account Holder Name</label>
                  <input value={bankAccountName} onChange={(e) => setBankAccountName(e.target.value)} placeholder="Account name" maxLength={100}
                    className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">Account Number</label>
                  <input value={bankAccount} onChange={(e) => setBankAccount(e.target.value)} placeholder="Account number" maxLength={50}
                    className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">Routing Number</label>
                  <input value={bankRouting} onChange={(e) => setBankRouting(e.target.value)} placeholder="Routing number" maxLength={50}
                    className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">Branch</label>
                  <input value={bankBranch} onChange={(e) => setBankBranch(e.target.value)} placeholder="Branch name" maxLength={100}
                    className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
                </div>
              </div>
            </div>

            <button
              onClick={handleSaveBilling}
              disabled={saving}
              className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Payment Methods
            </button>
          </div>
        </TabsContent>

        {/* Transactions Tab */}
        <TabsContent value="transactions" className="mt-4">
          {transactions.length === 0 ? (
            <div className="flex flex-col items-center py-16 rounded-xl border border-border">
              <Clock className="h-12 w-12 text-muted-foreground" />
              <h2 className="mt-4 font-heading text-lg font-bold text-foreground">No transactions yet</h2>
              <p className="mt-2 text-sm text-muted-foreground">Your deposit and withdrawal history will appear here.</p>
            </div>
          ) : (
            <div className="rounded-xl border border-border overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-secondary/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Date</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden sm:table-cell">Method</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Amount</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
                    <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden sm:table-cell">Reference</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {transactions.map((tx) => (
                    <tr key={tx.id}>
                      <td className="px-4 py-3 text-foreground">{new Date(tx.created_at).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-foreground hidden sm:table-cell">
                        <span className="flex items-center gap-1.5">
                          {PAYMENT_ICONS[tx.method] || "💳"} {tx.method}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold text-foreground">${Number(tx.amount).toFixed(2)}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          tx.status === "completed" ? "bg-green-500/10 text-green-500" :
                          tx.status === "pending" ? "bg-yellow-500/10 text-yellow-500" :
                          "bg-red-500/10 text-red-500"
                        }`}>
                          {tx.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground hidden sm:table-cell">{tx.reference_number || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>

        {/* Wallet Tab */}
        <TabsContent value="wallet" className="mt-4 space-y-4">
          <div className="rounded-xl border border-primary/30 bg-primary/5 p-6 text-center">
            <Wallet className="mx-auto h-10 w-10 text-primary" />
            <p className="mt-3 text-3xl font-bold text-foreground">${walletBalance.toFixed(2)}</p>
            <p className="mt-1 text-sm text-muted-foreground">Current wallet balance</p>
            <div className="mt-4 flex justify-center gap-3">
              <button className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
                <ArrowDownLeft className="h-4 w-4" /> Add Funds
              </button>
              <button className="flex items-center gap-2 rounded-full border border-border px-6 py-2.5 text-sm font-medium text-foreground hover:bg-secondary">
                <ArrowUpRight className="h-4 w-4" /> Withdraw
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="font-semibold text-foreground">How Wallet Works</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="mt-0.5 text-primary">•</span>
                Add funds to your wallet using bKash, Nagad, PayPal, Binance, or Stripe
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 text-primary">•</span>
                Use wallet balance to boost videos, purchase promotions, or pay for services
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 text-primary">•</span>
                Withdraw earnings anytime to your saved payment method
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-0.5 text-primary">•</span>
                All transactions are tracked and visible in the history tab
              </li>
            </ul>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default StudioBilling;
