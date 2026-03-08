import { useState } from "react";
import { Crown, ArrowLeft, Star, Lock, Users, Video, Award, DollarSign, X, Smartphone, Wallet, CreditCard, CircleDollarSign, Check } from "lucide-react";
import { Link } from "react-router-dom";
import Layout from "@/components/Layout";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const TIERS = [
  {
    name: "Fan",
    price: "$2.99/mo",
    priceNum: 2.99,
    color: "border-sky-500/40 bg-sky-500/5",
    badge: "💙",
    perks: ["Fan badge on comments", "Ad-free viewing", "Early access to videos"],
  },
  {
    name: "Super Fan",
    price: "$9.99/mo",
    priceNum: 9.99,
    color: "border-amber-500/40 bg-amber-500/5",
    badge: "⭐",
    perks: ["All Fan perks", "Exclusive members-only videos", "Monthly live Q&A", "Custom emoji in chat"],
  },
  {
    name: "VIP",
    price: "$24.99/mo",
    priceNum: 24.99,
    color: "border-violet-500/40 bg-violet-500/5",
    badge: "👑",
    perks: ["All Super Fan perks", "Private Discord/group access", "1-on-1 video call monthly", "Behind the scenes content", "Credits in videos"],
  },
];

const PAYMENT_METHODS = [
  { id: "bkash", name: "bKash", icon: Smartphone, color: "text-pink-500", desc: "Mobile payment" },
  { id: "nagad", name: "Nagad", icon: Smartphone, color: "text-orange-500", desc: "Mobile payment" },
  { id: "paypal", name: "PayPal", icon: Wallet, color: "text-blue-500", desc: "Online payment" },
  { id: "binance", name: "Binance", icon: CircleDollarSign, color: "text-yellow-500", desc: "Crypto payment" },
  { id: "stripe", name: "Stripe", icon: CreditCard, color: "text-indigo-500", desc: "Card payment" },
];

const FanMembership = () => {
  const [selectedTier, setSelectedTier] = useState<string | null>(null);
  const [showPayment, setShowPayment] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [paymentTier, setPaymentTier] = useState<typeof TIERS[0] | null>(null);
  const { user } = useAuth();

  const handleChoosePlan = (tier: typeof TIERS[0]) => {
    if (!user) {
      toast.error("Please login to subscribe");
      return;
    }
    setPaymentTier(tier);
    setSelectedMethod(null);
    setShowPayment(true);
  };

  const handlePayment = async () => {
    if (!selectedMethod || !paymentTier || !user) return;
    setProcessing(true);
    try {
      // Record payment
      await supabase.from("payments").insert({
        user_id: user.id,
        amount: paymentTier.priceNum,
        method: selectedMethod,
        status: "pending",
        note: `Fan Membership - ${paymentTier.name} tier`,
      });
      
      toast.success(`${paymentTier.name} membership activated via ${PAYMENT_METHODS.find(m => m.id === selectedMethod)?.name}!`);
      setSelectedTier(paymentTier.name);
      setShowPayment(false);
    } catch {
      toast.error("Payment failed. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Layout>
      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="flex items-center gap-3 mb-6">
          <Link to="/" className="rounded-full p-2 hover:bg-secondary">
            <ArrowLeft className="h-5 w-5 text-muted-foreground" />
          </Link>
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground">
              <Crown className="h-7 w-7 text-primary" /> Fan Membership
            </h1>
            <p className="text-sm text-muted-foreground">
              Join exclusive creator communities and unlock premium content
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-border bg-card p-4 text-center">
            <Users className="mx-auto h-6 w-6 text-primary" />
            <p className="mt-1 text-xl font-bold text-foreground">0</p>
            <p className="text-xs text-muted-foreground">Active Memberships</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 text-center">
            <Video className="mx-auto h-6 w-6 text-amber-500" />
            <p className="mt-1 text-xl font-bold text-foreground">0</p>
            <p className="text-xs text-muted-foreground">Exclusive Videos</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 text-center">
            <Award className="mx-auto h-6 w-6 text-emerald-500" />
            <p className="mt-1 text-xl font-bold text-foreground">0</p>
            <p className="text-xs text-muted-foreground">Badges Earned</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 text-center">
            <DollarSign className="mx-auto h-6 w-6 text-violet-500" />
            <p className="mt-1 text-xl font-bold text-foreground">$0</p>
            <p className="text-xs text-muted-foreground">Total Spent</p>
          </div>
        </div>

        {/* Tier cards */}
        <h2 className="mt-8 text-lg font-bold text-foreground">Membership Tiers</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`rounded-2xl border-2 p-6 transition-all hover:shadow-lg ${
                selectedTier === tier.name
                  ? tier.color + " shadow-lg scale-[1.02]"
                  : "border-border bg-card hover:border-primary/20"
              }`}
            >
              <div className="text-center">
                <span className="text-4xl">{tier.badge}</span>
                <h3 className="mt-2 text-lg font-bold text-foreground">{tier.name}</h3>
                <p className="text-2xl font-extrabold text-primary mt-1">{tier.price}</p>
              </div>
              <ul className="mt-4 space-y-2">
                {tier.perks.map((perk) => (
                  <li key={perk} className="flex items-start gap-2 text-xs text-muted-foreground">
                    <Star className="h-3.5 w-3.5 shrink-0 text-primary mt-0.5" />
                    {perk}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => selectedTier === tier.name ? null : handleChoosePlan(tier)}
                className={`mt-5 w-full rounded-full py-2.5 text-sm font-semibold transition-colors ${
                  selectedTier === tier.name
                    ? "bg-primary text-primary-foreground cursor-default"
                    : "bg-secondary text-foreground hover:bg-muted cursor-pointer"
                }`}
              >
                {selectedTier === tier.name ? (
                  <span className="flex items-center justify-center gap-1.5"><Check className="h-4 w-4" /> Active</span>
                ) : "Choose Plan"}
              </button>
            </div>
          ))}
        </div>

        {/* Exclusive content */}
        <h2 className="mt-8 text-lg font-bold text-foreground">Members-Only Content</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="relative aspect-video bg-secondary flex items-center justify-center">
                <Lock className="h-10 w-10 text-muted-foreground/40" />
                <div className="absolute top-2 left-2">
                  <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white">
                    MEMBERS ONLY
                  </span>
                </div>
              </div>
              <div className="p-3">
                <p className="text-sm font-semibold text-foreground">Exclusive Content #{i}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Join a membership to unlock this content
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Payment Modal */}
      {showPayment && paymentTier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border p-5">
              <div>
                <h3 className="text-lg font-bold text-foreground">Complete Payment</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {paymentTier.badge} {paymentTier.name} — {paymentTier.price}
                </p>
              </div>
              <button onClick={() => setShowPayment(false)} className="rounded-full p-1.5 hover:bg-secondary">
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>

            {/* Payment Methods */}
            <div className="p-5 space-y-3">
              <p className="text-sm font-semibold text-foreground mb-3">Select Payment Method</p>
              {PAYMENT_METHODS.map((method) => {
                const Icon = method.icon;
                const isSelected = selectedMethod === method.id;
                return (
                  <button
                    key={method.id}
                    onClick={() => setSelectedMethod(method.id)}
                    className={`w-full flex items-center gap-3 rounded-xl border-2 p-3.5 transition-all text-left ${
                      isSelected
                        ? "border-primary bg-primary/5 shadow-sm"
                        : "border-border bg-background hover:border-primary/30"
                    }`}
                  >
                    <div className={`rounded-lg bg-secondary p-2 ${method.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-foreground">{method.name}</p>
                      <p className="text-xs text-muted-foreground">{method.desc}</p>
                    </div>
                    <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                      isSelected ? "border-primary bg-primary" : "border-muted-foreground/30"
                    }`}>
                      {isSelected && <Check className="h-3 w-3 text-primary-foreground" />}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Footer */}
            <div className="border-t border-border p-5">
              <button
                onClick={handlePayment}
                disabled={!selectedMethod || processing}
                className="w-full rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {processing ? "Processing..." : `Pay ${paymentTier.price}`}
              </button>
              <p className="mt-2 text-center text-[10px] text-muted-foreground">
                Secure payment • Cancel anytime
              </p>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default FanMembership;
