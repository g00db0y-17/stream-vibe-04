import { useState } from "react";
import { Heart, DollarSign, Send, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useCurrency } from "@/contexts/CurrencyContext";

interface DonateModalProps {
  creatorId: string;
  creatorName: string;
  isOpen: boolean;
  onClose: () => void;
}

const AMOUNTS = [1, 5, 10, 25, 50, 100];

const DonateModal = ({ creatorId, creatorName, isOpen, onClose }: DonateModalProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { format: formatCurrency } = useCurrency();
  const [amount, setAmount] = useState(5);
  const [customAmount, setCustomAmount] = useState("");
  const [message, setMessage] = useState("");
  const [method, setMethod] = useState("bkash");
  const [sending, setSending] = useState(false);

  if (!isOpen) return null;

  const finalAmount = customAmount ? parseFloat(customAmount) : amount;

  const handleDonate = async () => {
    if (!user) { toast.error("Login required"); navigate("/login"); return; }
    if (!finalAmount || finalAmount <= 0) { toast.error("Enter a valid amount"); return; }

    setSending(true);
    const { error } = await supabase.from("creator_donations").insert({
      creator_id: creatorId,
      donor_id: user.id,
      amount: finalAmount,
      message: message.trim() || null,
      method,
    });

    if (error) { toast.error("Donation failed"); setSending(false); return; }
    toast.success(`$${finalAmount} donated to ${creatorName}!`);
    onClose();
    setSending(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/60 backdrop-blur-sm" onClick={onClose}>
      <div onClick={e => e.stopPropagation()} className="w-full max-w-md mx-4 rounded-2xl border border-border bg-card p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading text-lg font-bold text-foreground flex items-center gap-2">
            <Heart className="h-5 w-5 text-pink-500" /> Support {creatorName}
          </h2>
          <button onClick={onClose} className="rounded-full p-1 hover:bg-secondary"><X className="h-5 w-5 text-muted-foreground" /></button>
        </div>

        <div className="space-y-4">
          {/* Preset amounts */}
          <div>
            <label className="text-sm font-semibold text-foreground mb-2 block">Amount</label>
            <div className="grid grid-cols-3 gap-2">
              {AMOUNTS.map(a => (
                <button key={a} onClick={() => { setAmount(a); setCustomAmount(""); }} className={`rounded-lg border py-2 text-sm font-semibold transition-colors ${amount === a && !customAmount ? "border-primary bg-primary/10 text-primary" : "border-border text-foreground hover:bg-secondary"}`}>
                  {formatCurrency(a)}
                </button>
              ))}
            </div>
            <input value={customAmount} onChange={e => setCustomAmount(e.target.value)} placeholder="Custom amount" type="number" min={1} className="mt-2 w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
          </div>

          {/* Payment method */}
          <div>
            <label className="text-sm font-semibold text-foreground mb-2 block">Payment Method</label>
            <select value={method} onChange={e => setMethod(e.target.value)} className="w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary">
              <option value="bkash">bKash</option>
              <option value="nagad">Nagad</option>
              <option value="paypal">PayPal</option>
              <option value="bank">Bank Transfer</option>
              <option value="binance">Binance</option>
            </select>
          </div>

          {/* Message */}
          <div>
            <label className="text-sm font-semibold text-foreground mb-1.5 block">Message (optional)</label>
            <textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="Leave a message..." rows={2} maxLength={200} className="w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
          </div>

          <button onClick={handleDonate} disabled={sending} className="w-full flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-pink-500 to-primary py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50">
            <DollarSign className="h-4 w-4" /> {sending ? "Processing..." : `Donate $${finalAmount}`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DonateModal;