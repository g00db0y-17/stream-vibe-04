import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Phone, User, Wallet, Building2, ChevronRight, CheckCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const steps = [
  { key: "basic", label: "Basic Info", icon: User },
  { key: "payment", label: "Payment Details", icon: Wallet },
];

const Onboarding = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);

  // Basic info
  const [username, setUsername] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");

  // Payment
  const [bkashNumber, setBkashNumber] = useState("");
  const [nagadNumber, setNagadNumber] = useState("");
  const [paypalEmail, setPaypalEmail] = useState("");
  const [binanceId, setBinanceId] = useState("");
  const [bankName, setBankName] = useState("");
  const [bankAccountName, setBankAccountName] = useState("");
  const [bankAccountNumber, setBankAccountNumber] = useState("");
  const [bankBranch, setBankBranch] = useState("");
  const [bankRoutingNumber, setBankRoutingNumber] = useState("");

  const reservedUsernames = ["admin", "administrator", "moderator", "mod", "support", "helpdesk", "system", "root", "superadmin", "staff", "official", "streamvault"];

  const handleNext = () => {
    if (step === 0) {
      if (!username.trim()) {
        toast.error("Username দিতে হবে");
        return;
      }
      if (reservedUsernames.includes(username.trim().toLowerCase())) {
        toast.error("এই username ব্যবহার করা যাবে না");
        return;
      }
      if (!phoneNumber.trim()) {
        toast.error("Phone number দিতে হবে");
        return;
      }
    }
    setStep(step + 1);
  };

  const handleFinish = async () => {
    if (!user) return;
    setSaving(true);

    const { error } = await supabase
      .from("profiles")
      .update({
        username,
        phone_number: phoneNumber,
        display_name: username,
        bkash_number: bkashNumber || null,
        nagad_number: nagadNumber || null,
        paypal_email: paypalEmail || null,
        binance_id: binanceId || null,
        bank_name: bankName || null,
        bank_account_name: bankAccountName || null,
        bank_account_number: bankAccountNumber || null,
        bank_branch: bankBranch || null,
        bank_routing_number: bankRoutingNumber || null,
        onboarding_completed: true,
      } as any)
      .eq("user_id", user.id);

    if (!error) {
      toast.success("Profile setup complete! 🎉");
      navigate("/");
    } else {
      toast.error("Something went wrong");
    }
    setSaving(false);
  };

  const handleSkip = async () => {
    if (!user) return;
    setSaving(true);
    
    const updates: any = { onboarding_completed: true };
    if (username.trim()) {
      updates.username = username;
      updates.display_name = username;
    }
    if (phoneNumber.trim()) updates.phone_number = phoneNumber;

    await supabase.from("profiles").update(updates).eq("user_id", user.id);
    navigate("/");
    setSaving(false);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Progress */}
        <div className="flex items-center justify-center gap-4 mb-8">
          {steps.map((s, i) => (
            <div key={s.key} className="flex items-center gap-2">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full transition-all ${
                  i <= step
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-muted-foreground"
                }`}
              >
                {i < step ? <CheckCircle className="h-5 w-5" /> : <s.icon className="h-5 w-5" />}
              </div>
              <span className={`hidden sm:inline text-sm font-medium ${i <= step ? "text-foreground" : "text-muted-foreground"}`}>
                {s.label}
              </span>
              {i < steps.length - 1 && (
                <ChevronRight className="h-4 w-4 text-muted-foreground mx-2" />
              )}
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 md:p-8">
          {/* Step 1: Basic Info */}
          {step === 0 && (
            <div>
              <h1 className="font-heading text-2xl font-bold text-foreground mb-2">
                Welcome! আপনার প্রোফাইল সেটআপ করুন
              </h1>
              <p className="text-sm text-muted-foreground mb-6">
                Username এবং phone number দিন
              </p>

              <div className="space-y-5">
                <div>
                  <label className="text-sm font-semibold text-foreground mb-1.5 block">
                    Username *
                  </label>
                  <div className="flex items-center gap-2 rounded-lg border border-border bg-secondary px-4 py-2.5">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="আপনার username লিখুন"
                      className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold text-foreground mb-1.5 block">
                    Phone Number *
                  </label>
                  <div className="flex items-center gap-2 rounded-lg border border-border bg-secondary px-4 py-2.5">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="+880 1XXXXXXXXX"
                      className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end mt-8">
                <button
                  onClick={handleNext}
                  className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                >
                  Next <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Payment Details */}
          {step === 1 && (
            <div>
              <h1 className="font-heading text-2xl font-bold text-foreground mb-2">
                Payment Details যোগ করুন
              </h1>
              <p className="text-sm text-muted-foreground mb-6">
                যেকোনো একটি বা একাধিক পেমেন্ট মেথড দিন (পরে ও দিতে পারবেন)
              </p>

              <div className="space-y-6">
                {/* Mobile Banking */}
                <div>
                  <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                    <Wallet className="h-4 w-4 text-primary" />
                    Mobile Banking
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <PaymentField label="bKash Number" value={bkashNumber} onChange={setBkashNumber} placeholder="01XXXXXXXXX" />
                    <PaymentField label="Nagad Number" value={nagadNumber} onChange={setNagadNumber} placeholder="01XXXXXXXXX" />
                  </div>
                </div>

                {/* Online Payment */}
                <div>
                  <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                    <Wallet className="h-4 w-4 text-primary" />
                    Online Payment
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <PaymentField label="PayPal Email" value={paypalEmail} onChange={setPaypalEmail} placeholder="your@email.com" />
                    <PaymentField label="Binance ID" value={binanceId} onChange={setBinanceId} placeholder="Binance Pay ID" />
                  </div>
                </div>

                {/* Bank Details */}
                <div>
                  <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-primary" />
                    Bank Details
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <PaymentField label="Bank Name" value={bankName} onChange={setBankName} placeholder="e.g. Dutch Bangla Bank" />
                    <PaymentField label="Account Holder Name" value={bankAccountName} onChange={setBankAccountName} placeholder="Full name" />
                    <PaymentField label="Account Number" value={bankAccountNumber} onChange={setBankAccountNumber} placeholder="Account number" />
                    <PaymentField label="Branch Name" value={bankBranch} onChange={setBankBranch} placeholder="Branch name" />
                    <PaymentField label="Routing Number" value={bankRoutingNumber} onChange={setBankRoutingNumber} placeholder="Routing number" />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between mt-8">
                <button
                  onClick={() => setStep(0)}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  ← Back
                </button>
                <div className="flex items-center gap-3">
                  <button
                    onClick={handleSkip}
                    disabled={saving}
                    className="text-sm text-muted-foreground hover:text-foreground"
                  >
                    Skip for now
                  </button>
                  <button
                    onClick={handleFinish}
                    disabled={saving}
                    className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                  >
                    <CheckCircle className="h-4 w-4" />
                    {saving ? "Saving..." : "Complete Setup"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const PaymentField = ({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder: string }) => (
  <div>
    <label className="text-xs font-medium text-muted-foreground mb-1 block">{label}</label>
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
    />
  </div>
);

export default Onboarding;
