import { useState, useEffect } from "react";
import { 
  Rocket, X, Eye, Users, ThumbsUp, Globe, Smartphone,
  Calendar, DollarSign, CreditCard, Check, Loader2, Target, Zap,
  Copy, Upload, Hash, ExternalLink
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useCurrency } from "@/contexts/CurrencyContext";

interface BoostModalProps {
  open: boolean;
  onClose: () => void;
  contentType: "video" | "short" | "live" | "post";
  contentId: string;
  contentTitle: string;
}

const GOALS = [
  { id: "views", label: "More Views", icon: Eye, desc: "Increase video views" },
  { id: "followers", label: "More Followers", icon: Users, desc: "Grow your audience" },
  { id: "engagement", label: "More Engagement", icon: ThumbsUp, desc: "Boost likes & comments" },
];

const DURATIONS = [
  { days: 1, label: "1 Day", price: 5 },
  { days: 3, label: "3 Days", price: 12 },
  { days: 7, label: "7 Days", price: 25 },
  { days: 14, label: "14 Days", price: 45 },
  { days: 30, label: "30 Days", price: 80 },
];

const COUNTRIES = ["All Countries", "Bangladesh", "India", "USA", "UK", "Canada", "Australia", "Germany", "France", "Japan", "Brazil"];
const AGE_GROUPS = ["13-17", "18-24", "25-34", "35-44", "45-54", "55+"];
const LANGUAGES = ["All Languages", "English", "Bangla", "Hindi", "Spanish", "Arabic", "French", "Portuguese", "German", "Japanese"];
const INTERESTS = ["Technology", "Gaming", "Music", "Sports", "Education", "Entertainment", "Food", "Travel", "Fashion", "Health"];
const DEVICES = ["All Devices", "Mobile", "Desktop", "Tablet"];

const PAYMENT_METHODS = [
  { id: "bkash", name: "bKash", color: "text-pink-500", label: "Number" },
  { id: "nagad", name: "Nagad", color: "text-orange-500", label: "Number" },
  { id: "paypal", name: "PayPal", color: "text-blue-500", label: "Email" },
  { id: "binance", name: "Binance Pay", color: "text-yellow-500", label: "ID" },
  { id: "stripe", name: "Stripe", color: "text-indigo-500", label: "Card" },
];

const DEFAULT_PLATFORM_INFO: Record<string, string> = {
  bkash: "01XXXXXXXXX",
  nagad: "01XXXXXXXXX",
  paypal: "payment@streamvault.com",
  binance: "streamvault_pay",
};

type PaymentStep = "select" | "details" | "confirm";

const BoostModal = ({ open, onClose, contentType, contentId, contentTitle }: BoostModalProps) => {
  const { user } = useAuth();
  const { format: formatCurrency } = useCurrency();
  const [step, setStep] = useState(1);
  const [goal, setGoal] = useState("views");
  const [duration, setDuration] = useState(3);
  const [dailyBudget, setDailyBudget] = useState(5);
  const [selectedCountries, setSelectedCountries] = useState<string[]>(["All Countries"]);
  const [selectedAgeGroups, setSelectedAgeGroups] = useState<string[]>([]);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(["All Languages"]);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [selectedDevices, setSelectedDevices] = useState<string[]>(["All Devices"]);
  const [paymentMethod, setPaymentMethod] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  // Payment deposit flow state
  const [payStep, setPayStep] = useState<PaymentStep>("select");
  const [transactionId, setTransactionId] = useState("");
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [platformInfo, setPlatformInfo] = useState<Record<string, string>>(DEFAULT_PLATFORM_INFO);

  useEffect(() => {
    if (!open) return;
    const loadSettings = async () => {
      const { data: settings } = await supabase
        .from("platform_settings")
        .select("key, value")
        .in("key", ["payment_bkash", "payment_nagad", "payment_paypal", "payment_binance"]);
      if (settings && settings.length > 0) {
        const info: Record<string, string> = { ...DEFAULT_PLATFORM_INFO };
        settings.forEach((s: any) => {
          const method = s.key.replace("payment_", "");
          info[method] = s.value;
        });
        setPlatformInfo(info);
      }
    };
    loadSettings();
  }, [open]);

  if (!open) return null;

  const totalBudget = dailyBudget * duration;
  const estimatedReach = Math.round(totalBudget * 180);
  const estimatedViews = Math.round(totalBudget * 45);

  const toggleArrayItem = (arr: string[], item: string, setter: (v: string[]) => void) => {
    if (arr.includes(item)) setter(arr.filter(i => i !== item));
    else setter([...arr, item]);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("File size must be under 5MB"); return; }
    setScreenshotFile(file);
    const reader = new FileReader();
    reader.onload = () => setScreenshotPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  };

  const getMethodInfo = () => {
    if (!paymentMethod) return null;
    const method = PAYMENT_METHODS.find((m) => m.id === paymentMethod);
    if (!method) return null;
    const detail = platformInfo[paymentMethod] || "Not configured";
    return { method, detail, label: method.label };
  };

  const handleSubmitBoost = async () => {
    if (!user || !paymentMethod || !transactionId.trim()) return;
    if (paymentMethod !== "stripe" && !screenshotFile) {
      toast.error("Please upload payment screenshot");
      return;
    }

    setProcessing(true);
    try {
      let screenshotUrl = "";

      if (screenshotFile) {
        const ext = screenshotFile.name.split(".").pop();
        const fileName = `${user.id}/boost_${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("verification-docs")
          .upload(fileName, screenshotFile);
        if (uploadError) { toast.error("Screenshot upload failed"); setProcessing(false); return; }
        const { data: urlData } = supabase.storage.from("verification-docs").getPublicUrl(fileName);
        screenshotUrl = urlData.publicUrl;
      }

      const startDate = new Date();
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + duration);

      const { data: campaign, error } = await supabase.from("boost_campaigns").insert({
        user_id: user.id,
        content_type: contentType,
        content_id: contentId,
        content_title: contentTitle,
        goal,
        duration_days: duration,
        start_date: startDate.toISOString(),
        end_date: endDate.toISOString(),
        daily_budget: dailyBudget,
        total_budget: totalBudget,
        pricing_model: "cpv",
        target_countries: selectedCountries,
        target_age_groups: selectedAgeGroups,
        target_languages: selectedLanguages,
        target_interests: selectedInterests,
        target_devices: selectedDevices,
        payment_method: paymentMethod,
        payment_status: "pending",
        payment_amount: totalBudget,
        status: "pending",
      }).select().single();

      if (error) throw error;

      // Record boost payment with screenshot and transaction ID
      await supabase.from("boost_payments").insert({
        campaign_id: campaign.id,
        user_id: user.id,
        amount: totalBudget,
        method: paymentMethod,
        status: "pending",
        reference_number: transactionId.trim(),
      });

      // Also record in payments table for admin visibility
      await supabase.from("payments").insert({
        user_id: user.id,
        amount: totalBudget,
        method: paymentMethod,
        status: "pending",
        reference_number: transactionId.trim(),
        note: `Boost Campaign - ${contentTitle} | Screenshot: ${screenshotUrl}`,
      });

      toast.success("Boost campaign submitted! Admin will verify payment and activate your campaign.");
      onClose();
    } catch (e: any) {
      toast.error(e.message || "Failed to create campaign");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-card p-4 rounded-t-2xl">
          <div className="flex items-center gap-2">
            <Rocket className="h-5 w-5 text-primary" />
            <div>
              <h3 className="text-lg font-bold text-foreground">Boost Content</h3>
              <p className="text-xs text-muted-foreground truncate max-w-[250px]">{contentTitle}</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-full p-1.5 hover:bg-secondary">
            <X className="h-5 w-5 text-muted-foreground" />
          </button>
        </div>

        {/* Steps indicator */}
        <div className="flex items-center gap-1 px-4 pt-4">
          {[1, 2, 3, 4].map(s => (
            <div key={s} className={`h-1.5 flex-1 rounded-full transition-colors ${s <= step ? "bg-primary" : "bg-muted"}`} />
          ))}
        </div>
        <p className="px-4 pt-1 text-xs text-muted-foreground">Step {step} of 4</p>

        <div className="p-4 space-y-4">
          {/* Step 1: Goal & Duration */}
          {step === 1 && (
            <>
              <div>
                <p className="text-sm font-semibold text-foreground mb-2">Campaign Goal</p>
                <div className="space-y-2">
                  {GOALS.map(g => (
                    <button key={g.id} onClick={() => setGoal(g.id)}
                      className={`w-full flex items-center gap-3 rounded-xl border-2 p-3 transition-all text-left ${
                        goal === g.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"
                      }`}>
                      <g.icon className={`h-5 w-5 ${goal === g.id ? "text-primary" : "text-muted-foreground"}`} />
                      <div>
                        <p className="text-sm font-semibold text-foreground">{g.label}</p>
                        <p className="text-xs text-muted-foreground">{g.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground mb-2">Campaign Duration</p>
                <div className="grid grid-cols-3 gap-2">
                  {DURATIONS.map(d => (
                    <button key={d.days} onClick={() => setDuration(d.days)}
                      className={`rounded-lg border-2 p-2.5 text-center transition-all ${
                        duration === d.days ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"
                      }`}>
                      <p className="text-sm font-bold text-foreground">{d.label}</p>
                      <p className="text-xs text-muted-foreground">~{formatCurrency(d.price)}</p>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Step 2: Targeting */}
          {step === 2 && (
            <>
              <div>
                <p className="text-sm font-semibold text-foreground mb-2 flex items-center gap-1.5"><Globe className="h-4 w-4" /> Countries</p>
                <div className="flex flex-wrap gap-1.5">
                  {COUNTRIES.map(c => (
                    <button key={c} onClick={() => toggleArrayItem(selectedCountries, c, setSelectedCountries)}
                      className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                        selectedCountries.includes(c) ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground hover:bg-muted"
                      }`}>{c}</button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground mb-2">Age Groups</p>
                <div className="flex flex-wrap gap-1.5">
                  {AGE_GROUPS.map(a => (
                    <button key={a} onClick={() => toggleArrayItem(selectedAgeGroups, a, setSelectedAgeGroups)}
                      className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                        selectedAgeGroups.includes(a) ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground hover:bg-muted"
                      }`}>{a}</button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground mb-2">Languages</p>
                <div className="flex flex-wrap gap-1.5">
                  {LANGUAGES.map(l => (
                    <button key={l} onClick={() => toggleArrayItem(selectedLanguages, l, setSelectedLanguages)}
                      className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                        selectedLanguages.includes(l) ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground hover:bg-muted"
                      }`}>{l}</button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground mb-2"><Target className="h-4 w-4 inline mr-1" />Interests</p>
                <div className="flex flex-wrap gap-1.5">
                  {INTERESTS.map(i => (
                    <button key={i} onClick={() => toggleArrayItem(selectedInterests, i, setSelectedInterests)}
                      className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                        selectedInterests.includes(i) ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground hover:bg-muted"
                      }`}>{i}</button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground mb-2"><Smartphone className="h-4 w-4 inline mr-1" />Devices</p>
                <div className="flex flex-wrap gap-1.5">
                  {DEVICES.map(d => (
                    <button key={d} onClick={() => toggleArrayItem(selectedDevices, d, setSelectedDevices)}
                      className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                        selectedDevices.includes(d) ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground hover:bg-muted"
                      }`}>{d}</button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Step 3: Budget */}
          {step === 3 && (
            <>
              <div>
                <p className="text-sm font-semibold text-foreground mb-2"><DollarSign className="h-4 w-4 inline mr-1" />Daily Budget</p>
                <div className="flex items-center gap-3">
                  <input type="range" min={1} max={100} value={dailyBudget}
                    onChange={(e) => setDailyBudget(Number(e.target.value))}
                    className="flex-1 accent-primary" />
                  <span className="text-lg font-bold text-primary w-16 text-right">${dailyBudget}/day</span>
                </div>
              </div>
              <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Duration</span>
                  <span className="font-semibold text-foreground">{duration} days</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Daily Budget</span>
                  <span className="font-semibold text-foreground">${dailyBudget}/day</span>
                </div>
                <div className="border-t border-border my-1" />
                <div className="flex justify-between text-sm">
                  <span className="font-semibold text-foreground">Total Budget</span>
                  <span className="text-lg font-bold text-primary">${totalBudget}</span>
                </div>
              </div>
              <div className="rounded-xl border border-border bg-card p-4 space-y-2">
                <p className="text-sm font-semibold text-foreground flex items-center gap-1.5"><Zap className="h-4 w-4 text-amber-500" /> Estimated Results</p>
                <div className="grid grid-cols-2 gap-3">
                  <div className="text-center">
                    <p className="text-xl font-bold text-foreground">{estimatedReach.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">Est. Impressions</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xl font-bold text-foreground">{estimatedViews.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">Est. Views</p>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Step 4: Payment with deposit flow */}
          {step === 4 && payStep === "select" && (
            <>
              <div>
                <p className="text-sm font-semibold text-foreground mb-3">Select Payment Method</p>
                <div className="space-y-2">
                  {PAYMENT_METHODS.map(m => (
                    <button key={m.id} onClick={() => setPaymentMethod(m.id)}
                      className={`w-full flex items-center gap-3 rounded-xl border-2 p-3 transition-all text-left ${
                        paymentMethod === m.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"
                      }`}>
                      <CreditCard className={`h-5 w-5 ${m.color}`} />
                      <span className="text-sm font-semibold text-foreground flex-1">{m.name}</span>
                      {paymentMethod === m.id && (
                        <div className="h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                          <Check className="h-3 w-3 text-primary-foreground" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
              <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-muted-foreground">Campaign Total</span>
                  <span className="text-lg font-bold text-primary">${totalBudget}</span>
                </div>
                <p className="text-[10px] text-muted-foreground">Campaign will be reviewed and activated after payment verification</p>
              </div>
            </>
          )}

          {/* Step 4b: Payment details */}
          {step === 4 && payStep === "details" && (() => {
            const info = getMethodInfo();
            if (!info) return null;
            return (
              <>
                <div className="rounded-xl border border-primary/30 bg-primary/5 p-4">
                  <p className="text-xs text-muted-foreground mb-1">
                    Send <span className="font-bold text-foreground">${totalBudget}</span> to this {info.method.name} {info.label}:
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex-1 rounded-lg bg-background border border-border px-4 py-3">
                      <p className="text-lg font-bold text-foreground font-mono tracking-wider">{info.detail}</p>
                    </div>
                    <button onClick={() => copyToClipboard(info.detail)}
                      className="rounded-lg bg-secondary p-3 hover:bg-muted transition-colors" title="Copy">
                      <Copy className="h-4 w-4 text-foreground" />
                    </button>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-2">
                    ⚠️ Make sure to send the exact amount. Reference: Boost - {contentTitle}
                  </p>
                </div>
                <div className="rounded-xl bg-secondary/50 p-4 space-y-2">
                  <p className="text-sm font-semibold text-foreground">Instructions:</p>
                  <ol className="text-xs text-muted-foreground space-y-1.5 list-decimal list-inside">
                    <li>Open your <span className="font-semibold text-foreground">{info.method.name}</span> app</li>
                    <li>Send <span className="font-semibold text-foreground">${totalBudget}</span> to the {info.label.toLowerCase()} above</li>
                    <li>Take a screenshot of the successful payment</li>
                    <li>Come back here and upload the screenshot + Transaction ID</li>
                  </ol>
                </div>
              </>
            );
          })()}

          {/* Step 4c: Upload screenshot + transaction ID */}
          {step === 4 && payStep === "confirm" && (
            <>
              <div>
                <label className="text-sm font-semibold text-foreground">Transaction ID / Reference Number</label>
                <input value={transactionId} onChange={(e) => setTransactionId(e.target.value)}
                  placeholder="Enter transaction ID..." maxLength={100}
                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary" />
              </div>
              <div>
                <label className="text-sm font-semibold text-foreground">Payment Screenshot</label>
                {screenshotPreview ? (
                  <div className="mt-1.5 relative rounded-xl border border-border overflow-hidden">
                    <img src={screenshotPreview} alt="Screenshot" className="w-full max-h-48 object-contain bg-secondary" />
                    <button onClick={() => { setScreenshotFile(null); setScreenshotPreview(null); }}
                      className="absolute top-2 right-2 rounded-full bg-black/60 p-1 hover:bg-black/80">
                      <X className="h-4 w-4 text-white" />
                    </button>
                  </div>
                ) : (
                  <label className="mt-1.5 flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-secondary/30 p-8 cursor-pointer hover:border-primary/30 transition-colors">
                    <Upload className="h-8 w-8 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">Click to upload screenshot</p>
                    <p className="text-[10px] text-muted-foreground">PNG, JPG up to 5MB</p>
                    <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                  </label>
                )}
              </div>
              <p className="text-center text-[10px] text-muted-foreground">
                Admin will verify your payment and activate boost within 24 hours
              </p>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 border-t border-border bg-card p-4 flex gap-2 rounded-b-2xl">
          {step === 4 && payStep !== "select" ? (
            <>
              <Button variant="outline" className="flex-1"
                onClick={() => payStep === "details" ? setPayStep("select") : setPayStep("details")}>
                Back
              </Button>
              {payStep === "details" ? (
                <Button className="flex-1" onClick={() => setPayStep("confirm")}>
                  I've Sent Payment
                </Button>
              ) : (
                <Button className="flex-1" onClick={handleSubmitBoost}
                  disabled={!transactionId.trim() || (!screenshotFile && paymentMethod !== "stripe") || processing}>
                  {processing ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Rocket className="h-4 w-4 mr-1" />}
                  {processing ? "Submitting..." : "Submit Campaign"}
                </Button>
              )}
            </>
          ) : (
            <>
              {step > 1 && (
                <Button variant="outline" className="flex-1" onClick={() => { if (step === 4) { setPayStep("select"); } setStep(step - 1); }}>Back</Button>
              )}
              {step < 4 ? (
                <Button className="flex-1" onClick={() => setStep(step + 1)}>Continue</Button>
              ) : (
                <Button className="flex-1" onClick={() => paymentMethod && setPayStep("details")} disabled={!paymentMethod}>
                  Continue
                </Button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default BoostModal;
