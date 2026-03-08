import { useState, useEffect } from "react";
import { Crown, ArrowLeft, Star, Lock, Users, Video, Award, DollarSign, X, Smartphone, Wallet, CreditCard, CircleDollarSign, Check, Upload, Copy, Clock, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import Layout from "@/components/Layout";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useCurrency } from "@/contexts/CurrencyContext";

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
  { id: "bkash", name: "bKash", icon: Smartphone, color: "text-pink-500", desc: "Mobile payment", detailKey: "bkash_number" as const },
  { id: "nagad", name: "Nagad", icon: Smartphone, color: "text-orange-500", desc: "Mobile payment", detailKey: "nagad_number" as const },
  { id: "paypal", name: "PayPal", icon: Wallet, color: "text-blue-500", desc: "Online payment", detailKey: "paypal_email" as const },
  { id: "binance", name: "Binance", icon: CircleDollarSign, color: "text-yellow-500", desc: "Crypto payment", detailKey: "binance_id" as const },
  { id: "stripe", name: "Stripe", icon: CreditCard, color: "text-indigo-500", desc: "Card payment", detailKey: null },
];

// Platform payment details (set by admin)
const PLATFORM_PAYMENT_INFO: Record<string, string> = {
  bkash: "01XXXXXXXXX",
  nagad: "01XXXXXXXXX",
  paypal: "payment@streamvault.com",
  binance: "streamvault_pay",
};

type PaymentStep = "select" | "details" | "confirm";

const FanMembership = () => {
  const { format: formatCurrency } = useCurrency();
  const [selectedTier, setSelectedTier] = useState<string | null>(null);
  const [showPayment, setShowPayment] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [paymentTier, setPaymentTier] = useState<typeof TIERS[0] | null>(null);
  const [step, setStep] = useState<PaymentStep>("select");
  const [transactionId, setTransactionId] = useState("");
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [myPayments, setMyPayments] = useState<any[]>([]);
  const [platformInfo, setPlatformInfo] = useState<Record<string, string>>(PLATFORM_PAYMENT_INFO);
  const { user } = useAuth();

  // Load platform payment settings and user's pending payments
  useEffect(() => {
    if (!user) return;
    const load = async () => {
      // Fetch user's membership payments
      const { data: payments } = await supabase
        .from("payments")
        .select("*")
        .eq("user_id", user.id)
        .like("note", "%Fan Membership%")
        .order("created_at", { ascending: false });
      setMyPayments(payments || []);

      // Check if any approved/legacy-delivered payment exists
      const activePayment = (payments || []).find((p: any) => p.status === "approved" || p.status === "delivered");
      if (activePayment) {
        // Extract tier name from note format: "Fan Membership - VIP tier | Screenshot: ..."
        const noteText = activePayment.note?.split(" | ")[0] || "";
        const tierName = noteText.replace("Fan Membership - ", "").replace(" tier", "").trim();
        const matchedTier = TIERS.find((t) => t.name === tierName);
        setSelectedTier(matchedTier ? matchedTier.name : null);
      } else {
        setSelectedTier(null);
      }

      // Load platform payment info from settings
      const { data: settings } = await supabase
        .from("platform_settings")
        .select("key, value")
        .in("key", ["payment_bkash", "payment_nagad", "payment_paypal", "payment_binance"]);
      if (settings && settings.length > 0) {
        const info: Record<string, string> = { ...PLATFORM_PAYMENT_INFO };
        settings.forEach((s: any) => {
          const method = s.key.replace("payment_", "");
          info[method] = s.value;
        });
        setPlatformInfo(info);
      }
    };
    load();
  }, [user]);

  const handleChoosePlan = (tier: typeof TIERS[0]) => {
    if (!user) {
      toast.error("Please login to subscribe");
      return;
    }
    // Check if already has pending payment for this tier
    const pending = myPayments.find((p: any) => p.status === "pending" && p.note?.includes(tier.name));
    if (pending) {
      toast.info("You already have a pending payment for this tier. Please wait for admin approval.");
      return;
    }
    setPaymentTier(tier);
    setSelectedMethod(null);
    setStep("select");
    setTransactionId("");
    setScreenshotFile(null);
    setScreenshotPreview(null);
    setShowPayment(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be under 5MB");
      return;
    }
    setScreenshotFile(file);
    const reader = new FileReader();
    reader.onload = () => setScreenshotPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  };

  const handleSubmitPayment = async () => {
    if (!selectedMethod || !paymentTier || !user || !transactionId.trim()) return;
    if (selectedMethod !== "stripe" && !screenshotFile) {
      toast.error("Please upload payment screenshot");
      return;
    }

    setProcessing(true);
    try {
      let screenshotUrl = "";

      // Upload screenshot if provided
      if (screenshotFile) {
        const ext = screenshotFile.name.split(".").pop();
        const fileName = `${user.id}/${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("verification-docs")
          .upload(fileName, screenshotFile);

        if (uploadError) {
          toast.error("Screenshot upload failed");
          setProcessing(false);
          return;
        }
        const { data: urlData } = supabase.storage.from("verification-docs").getPublicUrl(fileName);
        screenshotUrl = urlData.publicUrl;
      }

      // Record payment with reference number (transaction ID) and screenshot URL in note
      await supabase.from("payments").insert({
        user_id: user.id,
        amount: paymentTier.priceNum,
        method: selectedMethod,
        status: "pending",
        reference_number: transactionId.trim(),
        note: `Fan Membership - ${paymentTier.name} tier | Screenshot: ${screenshotUrl}`,
      });

      toast.success("Payment submitted! Admin will verify and approve your membership.");
      setShowPayment(false);

      // Refresh payments
      const { data: payments } = await supabase
        .from("payments")
        .select("*")
        .eq("user_id", user.id)
        .like("note", "%Fan Membership%")
        .order("created_at", { ascending: false });
      setMyPayments(payments || []);
    } catch {
      toast.error("Payment submission failed. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  const getMethodInfo = () => {
    if (!selectedMethod) return null;
    const method = PAYMENT_METHODS.find((m) => m.id === selectedMethod);
    if (!method) return null;
    const detail = platformInfo[selectedMethod] || "Not configured";
    let label = "Account";
    if (selectedMethod === "bkash" || selectedMethod === "nagad") label = "Number";
    else if (selectedMethod === "paypal") label = "Email";
    else if (selectedMethod === "binance") label = "ID";
    return { method, detail, label };
  };

  const pendingPayment = myPayments.find((p: any) => p.status === "pending");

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

        {/* Pending payment notice */}
        {pendingPayment && (
          <div className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 flex items-start gap-3">
            <Clock className="h-5 w-5 text-amber-500 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-foreground">Payment Pending Approval</p>
              <p className="text-xs text-muted-foreground mt-1">
                Your {pendingPayment.method?.toUpperCase()} payment of ${pendingPayment.amount} is awaiting admin verification. 
                Transaction ID: {pendingPayment.reference_number || "N/A"}
              </p>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-border bg-card p-4 text-center">
            <Users className="mx-auto h-6 w-6 text-primary" />
            <p className="mt-1 text-xl font-bold text-foreground">{selectedTier ? 1 : 0}</p>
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
            <p className="mt-1 text-xl font-bold text-foreground">
              {formatCurrency(myPayments.filter((p: any) => p.status === "approved").reduce((s: number, p: any) => s + Number(p.amount), 0))}
            </p>
            <p className="text-xs text-muted-foreground">Total Spent</p>
          </div>
        </div>

        {/* Tier cards */}
        <h2 className="mt-8 text-lg font-bold text-foreground">Membership Tiers</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {TIERS.map((tier) => {
            const isPending = myPayments.some((p: any) => p.status === "pending" && p.note?.includes(tier.name));
            return (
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
                  <p className="text-2xl font-extrabold text-primary mt-1">{formatCurrency(tier.priceNum)}/mo</p>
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
                  onClick={() => handleChoosePlan(tier)}
                  disabled={selectedTier === tier.name || isPending}
                  className={`mt-5 w-full rounded-full py-2.5 text-sm font-semibold transition-colors ${
                    selectedTier === tier.name
                      ? "bg-primary text-primary-foreground cursor-default"
                      : isPending
                      ? "bg-amber-500/20 text-amber-500 cursor-default"
                      : "bg-secondary text-foreground hover:bg-muted cursor-pointer"
                  }`}
                >
                  {selectedTier === tier.name ? (
                    <span className="flex items-center justify-center gap-1.5"><CheckCircle2 className="h-4 w-4" /> Active</span>
                  ) : isPending ? (
                    <span className="flex items-center justify-center gap-1.5"><Clock className="h-4 w-4" /> Pending Approval</span>
                  ) : "Choose Plan"}
                </button>
              </div>
            );
          })}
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

        {/* Payment History */}
        {myPayments.length > 0 && (
          <>
            <h2 className="mt-8 text-lg font-bold text-foreground">Payment History</h2>
            <div className="mt-4 space-y-2">
              {myPayments.map((p: any) => (
                <div key={p.id} className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
                  <div>
                    <p className="text-sm font-semibold text-foreground">{p.note?.split(" | ")[0]}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {p.method?.toUpperCase()} • TxID: {p.reference_number || "N/A"} • {new Date(p.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-foreground">${p.amount}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      p.status === "approved" ? "bg-emerald-500/20 text-emerald-500" :
                      p.status === "pending" ? "bg-amber-500/20 text-amber-500" :
                      "bg-red-500/20 text-red-500"
                    }`}>
                      {p.status?.toUpperCase()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Payment Modal - Multi-step */}
      {showPayment && paymentTier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border p-5 sticky top-0 bg-card z-10 rounded-t-2xl">
              <div>
                <h3 className="text-lg font-bold text-foreground">
                  {step === "select" ? "Select Payment Method" : step === "details" ? "Payment Details" : "Confirm Payment"}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {paymentTier.badge} {paymentTier.name} — {paymentTier.price}
                </p>
              </div>
              <button onClick={() => setShowPayment(false)} className="rounded-full p-1.5 hover:bg-secondary">
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>

            {/* Step 1: Select Method */}
            {step === "select" && (
              <div className="p-5 space-y-3">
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
                <div className="pt-3">
                  <button
                    onClick={() => selectedMethod && setStep("details")}
                    disabled={!selectedMethod}
                    className="w-full rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
                  >
                    Continue
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Show Payment Details */}
            {step === "details" && (() => {
              const info = getMethodInfo();
              if (!info) return null;
              return (
                <div className="p-5 space-y-4">
                  {/* Payment info card */}
                  <div className="rounded-xl border border-primary/30 bg-primary/5 p-4">
                    <p className="text-xs text-muted-foreground mb-1">Send <span className="font-bold text-foreground">{paymentTier.price}</span> to this {info.method.name} {info.label}:</p>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex-1 rounded-lg bg-background border border-border px-4 py-3">
                        <p className="text-lg font-bold text-foreground font-mono tracking-wider">{info.detail}</p>
                      </div>
                      <button
                        onClick={() => copyToClipboard(info.detail)}
                        className="rounded-lg bg-secondary p-3 hover:bg-muted transition-colors"
                        title="Copy"
                      >
                        <Copy className="h-4 w-4 text-foreground" />
                      </button>
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-2">
                      ⚠️ Make sure to send the exact amount. Reference: {paymentTier.name} Membership
                    </p>
                  </div>

                  {/* Instructions */}
                  <div className="rounded-xl bg-secondary/50 p-4 space-y-2">
                    <p className="text-sm font-semibold text-foreground">Instructions:</p>
                    <ol className="text-xs text-muted-foreground space-y-1.5 list-decimal list-inside">
                      <li>Open your <span className="font-semibold text-foreground">{info.method.name}</span> app</li>
                      <li>Send <span className="font-semibold text-foreground">{paymentTier.price}</span> to the {info.label.toLowerCase()} above</li>
                      <li>Take a screenshot of the successful payment</li>
                      <li>Come back here and upload the screenshot + Transaction ID</li>
                    </ol>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => setStep("select")}
                      className="flex-1 rounded-full bg-secondary py-3 text-sm font-semibold text-foreground hover:bg-muted"
                    >
                      Back
                    </button>
                    <button
                      onClick={() => setStep("confirm")}
                      className="flex-1 rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground hover:opacity-90"
                    >
                      I've Sent Payment
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* Step 3: Upload Screenshot + Transaction ID */}
            {step === "confirm" && (
              <div className="p-5 space-y-4">
                {/* Transaction ID */}
                <div>
                  <label className="text-sm font-semibold text-foreground">Transaction ID / Reference Number</label>
                  <input
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    placeholder="Enter transaction ID..."
                    maxLength={100}
                    className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary"
                  />
                </div>

                {/* Screenshot upload */}
                <div>
                  <label className="text-sm font-semibold text-foreground">Payment Screenshot</label>
                  {screenshotPreview ? (
                    <div className="mt-1.5 relative rounded-xl border border-border overflow-hidden">
                      <img src={screenshotPreview} alt="Screenshot" className="w-full max-h-48 object-contain bg-secondary" />
                      <button
                        onClick={() => { setScreenshotFile(null); setScreenshotPreview(null); }}
                        className="absolute top-2 right-2 rounded-full bg-black/60 p-1 hover:bg-black/80"
                      >
                        <X className="h-4 w-4 text-white" />
                      </button>
                    </div>
                  ) : (
                    <label className="mt-1.5 flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-secondary/30 p-8 cursor-pointer hover:border-primary/30 transition-colors">
                      <Upload className="h-8 w-8 text-muted-foreground" />
                      <p className="text-xs text-muted-foreground">Click to upload screenshot</p>
                      <p className="text-[10px] text-muted-foreground">PNG, JPG up to 5MB</p>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => setStep("details")}
                    className="flex-1 rounded-full bg-secondary py-3 text-sm font-semibold text-foreground hover:bg-muted"
                  >
                    Back
                  </button>
                  <button
                    onClick={handleSubmitPayment}
                    disabled={!transactionId.trim() || !screenshotFile || processing}
                    className="flex-1 rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
                  >
                    {processing ? "Submitting..." : "Submit Payment"}
                  </button>
                </div>

                <p className="text-center text-[10px] text-muted-foreground">
                  Admin will verify your payment and activate your membership within 24 hours
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
};

export default FanMembership;
