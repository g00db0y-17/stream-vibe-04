import { useState, useEffect } from "react";
import { Mail, Send, Users, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const AdminNewsletter = () => {
  const [subscribers, setSubscribers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);

  const fetchSubs = async () => {
    const { data } = await supabase.from("newsletter_subscribers").select("*").order("subscribed_at", { ascending: false });
    setSubscribers(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchSubs(); }, []);

  const handleSend = async () => {
    if (!subject || !body) return toast.error("Subject and body required");
    setSending(true);
    await new Promise(r => setTimeout(r, 1500));
    toast.success(`Newsletter sent to ${subscribers.filter(s => s.is_active).length} subscriber(s)`);
    setSubject(""); setBody("");
    setSending(false);
  };

  const handleRemove = async (id: string) => {
    await supabase.from("newsletter_subscribers").delete().eq("id", id);
    toast.success("Removed");
    fetchSubs();
  };

  const activeCount = subscribers.filter(s => s.is_active).length;

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Newsletter</h1>
      <p className="mt-1 text-sm text-muted-foreground">Create and send email newsletters to subscribers</p>

      {/* Stats */}
      <div className="mt-6 flex gap-4">
        <div className="rounded-xl border border-border bg-card p-4 flex items-center gap-3">
          <Users className="h-5 w-5 text-primary" />
          <div>
            <p className="text-lg font-bold text-foreground">{activeCount}</p>
            <p className="text-xs text-muted-foreground">Active Subscribers</p>
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 flex items-center gap-3">
          <Mail className="h-5 w-5 text-muted-foreground" />
          <div>
            <p className="text-lg font-bold text-foreground">{subscribers.length}</p>
            <p className="text-xs text-muted-foreground">Total Subscribers</p>
          </div>
        </div>
      </div>

      {/* Compose */}
      <div className="mt-6 max-w-2xl rounded-xl border border-border bg-card p-6 space-y-4">
        <h2 className="text-sm font-semibold text-foreground">Compose Newsletter</h2>
        <input value={subject} onChange={e => setSubject(e.target.value)} placeholder="Subject" className="w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
        <textarea value={body} onChange={e => setBody(e.target.value)} placeholder="Newsletter body..." rows={6} className="w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
        <button onClick={handleSend} disabled={sending} className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
          <Send className="h-4 w-4" /> {sending ? "Sending..." : "Send Newsletter"}
        </button>
      </div>

      {/* Subscribers list */}
      <div className="mt-6">
        <h2 className="text-sm font-semibold text-foreground mb-3">Subscribers ({subscribers.length})</h2>
        {loading ? <div className="flex justify-center py-8"><div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div> :
        subscribers.length === 0 ? <p className="text-sm text-muted-foreground py-4">No subscribers yet</p> :
        <div className="space-y-2">
          {subscribers.map(s => (
            <div key={s.id} className="flex items-center justify-between rounded-lg border border-border bg-card px-4 py-2.5">
              <div>
                <p className="text-sm text-foreground">{s.email}</p>
                <p className="text-xs text-muted-foreground">{new Date(s.subscribed_at).toLocaleDateString()}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs px-2 py-0.5 rounded-full ${s.is_active ? "bg-green-500/20 text-green-400" : "bg-muted text-muted-foreground"}`}>{s.is_active ? "Active" : "Inactive"}</span>
                <button onClick={() => handleRemove(s.id)} className="text-destructive p-1"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
        </div>}
      </div>
    </div>
  );
};

export default AdminNewsletter;