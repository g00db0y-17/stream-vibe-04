import { useState, useEffect, useRef } from "react";
import { Play, Clock, MessageSquare, Bell, BarChart3, Users, Film, Plus, Trash2, Send, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { format } from "date-fns";

interface Premiere {
  id: string;
  title: string;
  description: string;
  scheduled_at: string;
  status: string;
  reminder_count: number;
  live_viewer_count: number;
  chat_enabled: boolean;
  created_at: string;
  video_id: string | null;
}

interface PremiereMessage {
  id: string;
  premiere_id: string;
  user_id: string;
  message: string;
  created_at: string;
}

const StudioPremiere = () => {
  const { user } = useAuth();
  const [premieres, setPremieres] = useState<Premiere[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [chatEnabled, setChatEnabled] = useState(true);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<PremiereMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user) fetchPremieres();
  }, [user]);

  useEffect(() => {
    if (!activeChatId) return;
    fetchMessages(activeChatId);
    const channel = supabase
      .channel(`premiere-chat-${activeChatId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "premiere_messages", filter: `premiere_id=eq.${activeChatId}` }, (payload) => {
        setMessages((prev) => [...prev, payload.new as PremiereMessage]);
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [activeChatId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchPremieres = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("premieres")
      .select("*")
      .eq("user_id", user!.id)
      .order("scheduled_at", { ascending: false });
    if (!error && data) setPremieres(data as Premiere[]);
    setLoading(false);
  };

  const fetchMessages = async (premiereId: string) => {
    const { data } = await supabase
      .from("premiere_messages")
      .select("*")
      .eq("premiere_id", premiereId)
      .order("created_at", { ascending: true });
    if (data) setMessages(data as PremiereMessage[]);
  };

  const createPremiere = async () => {
    if (!title || !scheduledAt) { toast.error("Title ও Schedule দিন"); return; }
    const { error } = await supabase.from("premieres").insert({
      user_id: user!.id,
      title,
      description,
      scheduled_at: new Date(scheduledAt).toISOString(),
      chat_enabled: chatEnabled,
    } as any);
    if (error) { toast.error("তৈরি করতে সমস্যা হয়েছে"); return; }
    toast.success("Premiere scheduled!");
    setTitle(""); setDescription(""); setScheduledAt(""); setShowForm(false);
    fetchPremieres();
  };

  const deletePremiere = async (id: string) => {
    const { error } = await supabase.from("premieres").delete().eq("id", id);
    if (error) { toast.error("Delete করতে সমস্যা"); return; }
    toast.success("Premiere deleted");
    if (activeChatId === id) setActiveChatId(null);
    fetchPremieres();
  };

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("premieres").update({ status } as any).eq("id", id);
    if (error) { toast.error("Update failed"); return; }
    toast.success(`Status: ${status}`);
    fetchPremieres();
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !activeChatId) return;
    const { error } = await supabase.from("premiere_messages").insert({
      premiere_id: activeChatId,
      user_id: user!.id,
      message: newMessage.trim(),
    } as any);
    if (!error) setNewMessage("");
  };

  const getStatus = (p: Premiere) => {
    const now = new Date();
    const scheduled = new Date(p.scheduled_at);
    if (p.status === "live") return "live";
    if (p.status === "ended") return "ended";
    if (scheduled <= now && p.status === "upcoming") return "upcoming";
    return p.status;
  };

  const stats = {
    total: premieres.length,
    live: premieres.filter((p) => p.status === "live").length,
    upcoming: premieres.filter((p) => p.status === "upcoming").length,
    ended: premieres.filter((p) => p.status === "ended").length,
  };

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Video Premiere</h1>
      <p className="mt-1 text-sm text-muted-foreground">Schedule premiere events for maximum audience engagement</p>

      {/* Stats */}
      <div className="mt-6 grid gap-4 grid-cols-2 sm:grid-cols-4">
        {[
          { icon: Film, label: "Total Premieres", value: stats.total },
          { icon: Play, label: "Live Now", value: stats.live },
          { icon: Clock, label: "Upcoming", value: stats.upcoming },
          { icon: BarChart3, label: "Ended", value: stats.ended },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-4">
            <s.icon className="h-5 w-5 text-primary" />
            <p className="mt-2 text-sm text-muted-foreground">{s.label}</p>
            <p className="text-xl font-bold text-foreground">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Header + Add */}
      <div className="mt-6 flex items-center justify-between">
        <h2 className="font-heading text-lg font-bold text-foreground">Premieres</h2>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-1.5 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
          <Plus className="h-4 w-4" /> Schedule Premiere
        </button>
      </div>

      {/* Create Form */}
      {showForm && (
        <div className="mt-3 rounded-xl border border-border bg-card p-4 space-y-3">
          <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" placeholder="Premiere Title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <textarea className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" placeholder="Description (optional)" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
          <input type="datetime-local" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} />
          <label className="flex items-center gap-2 text-sm text-foreground">
            <input type="checkbox" checked={chatEnabled} onChange={(e) => setChatEnabled(e.target.checked)} className="accent-primary" /> Enable Live Chat
          </label>
          <div className="flex gap-2">
            <button onClick={createPremiere} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">Create</button>
            <button onClick={() => setShowForm(false)} className="rounded-lg bg-muted px-4 py-2 text-sm text-muted-foreground hover:opacity-90">Cancel</button>
          </div>
        </div>
      )}

      {/* List */}
      {loading ? (
        <p className="mt-6 text-sm text-muted-foreground">Loading...</p>
      ) : premieres.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">কোনো Premiere নেই। নতুন একটি Schedule করুন।</p>
      ) : (
        <div className="mt-3 space-y-3">
          {premieres.map((p) => {
            const st = getStatus(p);
            return (
              <div key={p.id} className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${st === "live" ? "bg-red-500/10" : st === "upcoming" ? "bg-primary/10" : "bg-muted/30"}`}>
                      {st === "live" ? <Play className="h-5 w-5 text-red-500" /> : st === "upcoming" ? <Clock className="h-5 w-5 text-primary" /> : <Film className="h-5 w-5 text-muted-foreground" />}
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-foreground truncate">{p.title}</p>
                      <p className="text-xs text-muted-foreground">{format(new Date(p.scheduled_at), "MMM d, yyyy h:mm a")}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${st === "upcoming" ? "bg-primary/10 text-primary" : st === "live" ? "bg-red-500/10 text-red-500" : "bg-muted text-muted-foreground"}`}>{st}</span>
                    <button onClick={() => deletePremiere(p.id)} className="text-muted-foreground hover:text-red-500"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>

                {p.description && <p className="mt-2 text-xs text-muted-foreground">{p.description}</p>}

                {/* Status controls */}
                <div className="mt-3 flex flex-wrap gap-2">
                  {st === "upcoming" && <button onClick={() => updateStatus(p.id, "live")} className="rounded-lg bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-500 hover:bg-red-500/20">Go Live</button>}
                  {st === "live" && <button onClick={() => updateStatus(p.id, "ended")} className="rounded-lg bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground hover:opacity-80">End Premiere</button>}
                  {p.chat_enabled && (
                    <button onClick={() => setActiveChatId(activeChatId === p.id ? null : p.id)} className="flex items-center gap-1 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/20">
                      <MessageSquare className="h-3.5 w-3.5" /> {activeChatId === p.id ? "Close Chat" : "Open Chat"}
                    </button>
                  )}
                </div>

                {/* Live Chat */}
                {activeChatId === p.id && (
                  <div className="mt-3 rounded-lg border border-border bg-background p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-foreground">Live Chat</span>
                      <button onClick={() => setActiveChatId(null)}><X className="h-4 w-4 text-muted-foreground" /></button>
                    </div>
                    <div className="h-48 overflow-y-auto space-y-2 mb-2">
                      {messages.length === 0 && <p className="text-xs text-muted-foreground text-center py-8">No messages yet</p>}
                      {messages.map((m) => (
                        <div key={m.id} className={`text-xs p-2 rounded-lg ${m.user_id === user?.id ? "bg-primary/10 text-primary ml-8" : "bg-muted/30 text-foreground mr-8"}`}>
                          {m.message}
                          <span className="block text-[10px] text-muted-foreground mt-0.5">{format(new Date(m.created_at), "h:mm a")}</span>
                        </div>
                      ))}
                      <div ref={chatEndRef} />
                    </div>
                    <div className="flex gap-2">
                      <input className="flex-1 rounded-lg border border-border bg-card px-3 py-1.5 text-sm text-foreground" placeholder="Type a message..." value={newMessage} onChange={(e) => setNewMessage(e.target.value)} onKeyDown={(e) => e.key === "Enter" && sendMessage()} />
                      <button onClick={sendMessage} className="rounded-lg bg-primary p-2 text-primary-foreground hover:opacity-90"><Send className="h-4 w-4" /></button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default StudioPremiere;
