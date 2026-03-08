import { useState, useEffect } from "react";
import { DollarSign, Award } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const AdminMonetization = () => {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("monetization").select("*").order("created_at", { ascending: false }).then(({ data }) => {
      setRecords(data || []);
      setLoading(false);
    });
  }, []);

  const updatePlayButton = async (userId: string, level: string) => {
    const { error } = await supabase.from("monetization").update({ play_button_level: level }).eq("user_id", userId);
    if (!error) {
      setRecords((prev) => prev.map((r) => (r.user_id === userId ? { ...r, play_button_level: level } : r)));
      toast.success(`Play button updated to ${level}`);
    }
  };

  const toggleMonetization = async (userId: string, current: boolean) => {
    const { error } = await supabase.from("monetization").update({ is_monetized: !current }).eq("user_id", userId);
    if (!error) {
      setRecords((prev) => prev.map((r) => (r.user_id === userId ? { ...r, is_monetized: !current } : r)));
      toast.success(!current ? "Monetization enabled" : "Monetization disabled");
    }
  };

  const toggleAds = async (userId: string, current: boolean) => {
    const { error } = await supabase.from("monetization").update({ google_ads_enabled: !current }).eq("user_id", userId);
    if (!error) {
      setRecords((prev) => prev.map((r) => (r.user_id === userId ? { ...r, google_ads_enabled: !current } : r)));
    }
  };

  if (loading) return <div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>;

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Monetization Management</h1>
      <p className="mt-1 text-sm text-muted-foreground">Manage channel monetization & play buttons</p>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-muted-foreground">
              <th className="pb-3 pr-4 font-medium">User ID</th>
              <th className="pb-3 pr-4 font-medium">Monetized</th>
              <th className="pb-3 pr-4 font-medium">Google Ads</th>
              <th className="pb-3 pr-4 font-medium">Earnings</th>
              <th className="pb-3 font-medium">Play Button</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.id} className="border-b border-border/50 hover:bg-secondary/50">
                <td className="py-3 pr-4 text-xs text-muted-foreground">{r.user_id.slice(0, 8)}...</td>
                <td className="py-3 pr-4">
                  <button
                    onClick={() => toggleMonetization(r.user_id, r.is_monetized)}
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      r.is_monetized ? "bg-green-500/20 text-green-400" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {r.is_monetized ? "Active" : "Inactive"}
                  </button>
                </td>
                <td className="py-3 pr-4">
                  <button
                    onClick={() => toggleAds(r.user_id, r.google_ads_enabled)}
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      r.google_ads_enabled ? "bg-blue-500/20 text-blue-400" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {r.google_ads_enabled ? "Enabled" : "Disabled"}
                  </button>
                </td>
                <td className="py-3 pr-4 text-foreground">${Number(r.total_earnings).toFixed(2)}</td>
                <td className="py-3">
                  <select
                    value={r.play_button_level}
                    onChange={(e) => updatePlayButton(r.user_id, e.target.value)}
                    className="rounded-lg border border-border bg-secondary px-2 py-1 text-xs text-foreground focus:outline-none"
                  >
                    <option value="none">None</option>
                    <option value="silver">🥈 Silver</option>
                    <option value="gold">🥇 Gold</option>
                    <option value="diamond">💎 Diamond</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminMonetization;
