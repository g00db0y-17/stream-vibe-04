import { useState } from "react";
import { 
  Rocket, X, Eye, Users, ThumbsUp, Globe, Smartphone, Monitor,
  Calendar, DollarSign, CreditCard, Check, Loader2, Target, Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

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
  { id: "bkash", name: "bKash", color: "text-pink-500" },
  { id: "nagad", name: "Nagad", color: "text-orange-500" },
  { id: "stripe", name: "Stripe", color: "text-indigo-500" },
  { id: "paypal", name: "PayPal", color: "text-blue-500" },
  { id: "binance", name: "Binance Pay", color: "text-yellow-500" },
];

const BoostModal = ({ open, onClose, contentType, contentId, contentTitle }: BoostModalProps) => {
  const { user } = useAuth();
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

  if (!open) return null;

  const totalBudget = dailyBudget * duration;
  const estimatedReach = Math.round(totalBudget * 180);
  const estimatedViews = Math.round(totalBudget * 45);
  const durationOption = DURATIONS.find(d => d.days === duration);

  const toggleArrayItem = (arr: string[], item: string, setter: (v: string[]) => void) => {
    if (arr.includes(item)) setter(arr.filter(i => i !== item));
    else setter([...arr, item]);
  };

  const handleLaunch = async () => {
    if (!user || !paymentMethod) return;
    setProcessing(true);
    try {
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
        payment_status: "paid",
        payment_amount: totalBudget,
        status: "pending",
      }).select().single();

      if (error) throw error;

      // Record payment
      await supabase.from("boost_payments").insert({
        campaign_id: campaign.id,
        user_id: user.id,
        amount: totalBudget,
        method: paymentMethod,
        status: "completed",
      });

      toast.success("Campaign submitted for review! It will be activated after admin approval.");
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
                    <button
                      key={g.id}
                      onClick={() => setGoal(g.id)}
                      className={`w-full flex items-center gap-3 rounded-xl border-2 p-3 transition-all text-left ${
                        goal === g.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"
                      }`}
                    >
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
                    <button
                      key={d.days}
                      onClick={() => setDuration(d.days)}
                      className={`rounded-lg border-2 p-2.5 text-center transition-all ${
                        duration === d.days ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"
                      }`}
                    >
                      <p className="text-sm font-bold text-foreground">{d.label}</p>
                      <p className="text-xs text-muted-foreground">~${d.price}</p>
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
                  <input
                    type="range"
                    min={1}
                    max={100}
                    value={dailyBudget}
                    onChange={(e) => setDailyBudget(Number(e.target.value))}
                    className="flex-1 accent-primary"
                  />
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

          {/* Step 4: Payment */}
          {step === 4 && (
            <>
              <div>
                <p className="text-sm font-semibold text-foreground mb-3">Select Payment Method</p>
                <div className="space-y-2">
                  {PAYMENT_METHODS.map(m => (
                    <button
                      key={m.id}
                      onClick={() => setPaymentMethod(m.id)}
                      className={`w-full flex items-center gap-3 rounded-xl border-2 p-3 transition-all text-left ${
                        paymentMethod === m.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"
                      }`}
                    >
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
                <p className="text-[10px] text-muted-foreground">Campaign will be reviewed before activation</p>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 border-t border-border bg-card p-4 flex gap-2 rounded-b-2xl">
          {step > 1 && (
            <Button variant="outline" className="flex-1" onClick={() => setStep(step - 1)}>Back</Button>
          )}
          {step < 4 ? (
            <Button className="flex-1" onClick={() => setStep(step + 1)}>Continue</Button>
          ) : (
            <Button className="flex-1" onClick={handleLaunch} disabled={!paymentMethod || processing}>
              {processing ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Rocket className="h-4 w-4 mr-1" />}
              {processing ? "Processing..." : `Launch Campaign — $${totalBudget}`}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default BoostModal;
