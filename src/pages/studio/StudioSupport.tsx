import { useState, useEffect, useRef } from "react";
import { Send, Plus, MessageCircle, Clock, CheckCircle, XCircle } from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const categories = ["general", "copyright", "monetization", "technical", "account", "appeal"];

const StudioSupport = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<any[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newTicket, setNewTicket] = useState({ subject: "", description: "", category: "general" });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      const { data } = await supabase
        .from("support_tickets")
        .select("*")
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false });
      setTickets(data || []);
      setLoading(false);
    };
    fetch();
  }, [user]);

  useEffect(() => {
    if (!selectedTicket) return;
    const fetchMessages = async () => {
      const { data } = await supabase
        .from("support_messages")
        .select("*")
        .eq("ticket_id", selectedTicket.id)
        .order("created_at", { ascending: true });
      setMessages(data || []);
    };
    fetchMessages();

    // Realtime subscription
    const channel = supabase
      .channel(`support-${selectedTicket.id}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "support_messages", filter: `ticket_id=eq.${selectedTicket.id}` }, (payload) => {
        setMessages((prev) => [...prev, payload.new]);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [selectedTicket]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const createTicket = async () => {
    if (!user || !newTicket.subject.trim() || !newTicket.description.trim()) return;
    const { data, error } = await supabase
      .from("support_tickets")
      .insert({ user_id: user.id, ...newTicket })
      .select()
      .single();
    if (error) {
      toast.error("Failed to create ticket");
    } else {
      setTickets((prev) => [data, ...prev]);
      setShowCreate(false);
      setNewTicket({ subject: "", description: "", category: "general" });
      setSelectedTicket(data);
      toast.success("Support ticket created");
    }
  };

  const sendMessage = async () => {
    if (!user || !selectedTicket || !newMessage.trim()) return;
    const { error } = await supabase.from("support_messages").insert({
      ticket_id: selectedTicket.id,
      sender_id: user.id,
      message: newMessage.trim(),
      is_admin: false,
    });
    if (!error) setNewMessage("");
    else toast.error("Failed to send message");
  };

  const statusIcon = (status: string) => {
    switch (status) {
      case "open": return <Clock className="h-4 w-4 text-blue-400" />;
      case "in_progress": return <MessageCircle className="h-4 w-4 text-yellow-400" />;
      case "resolved": return <CheckCircle className="h-4 w-4 text-green-400" />;
      case "closed": return <XCircle className="h-4 w-4 text-muted-foreground" />;
      default: return null;
    }
  };

  if (loading) {
    return <div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Support</h1>
          <p className="text-sm text-muted-foreground">Get help with your channel</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          New Ticket
        </button>
      </div>

      {/* Create ticket modal */}
      {showCreate && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 rounded-xl border border-border bg-card p-5">
          <h3 className="font-heading text-base font-bold text-foreground">Create Support Ticket</h3>
          <div className="mt-3 space-y-3">
            <input
              value={newTicket.subject}
              onChange={(e) => setNewTicket({ ...newTicket, subject: e.target.value })}
              placeholder="Subject"
              className="w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <select
              value={newTicket.category}
              onChange={(e) => setNewTicket({ ...newTicket, category: e.target.value })}
              className="w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
              ))}
            </select>
            <textarea
              value={newTicket.description}
              onChange={(e) => setNewTicket({ ...newTicket, description: e.target.value })}
              placeholder="Describe your issue..."
              rows={3}
              className="w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <div className="flex gap-2">
              <button onClick={createTicket} className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
                Submit
              </button>
              <button onClick={() => setShowCreate(false)} className="rounded-full bg-secondary px-4 py-2 text-sm font-medium text-foreground hover:bg-muted">
                Cancel
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Ticket list + chat */}
      <div className="mt-6 flex gap-4 overflow-hidden" style={{ height: "calc(100vh - 280px)" }}>
        {/* Ticket list */}
        <div className="w-full max-w-sm shrink-0 overflow-y-auto rounded-xl border border-border bg-card">
          {tickets.length > 0 ? (
            tickets.map((t) => (
              <button
                key={t.id}
                onClick={() => setSelectedTicket(t)}
                className={`flex w-full items-start gap-3 border-b border-border p-4 text-left transition-colors hover:bg-secondary ${
                  selectedTicket?.id === t.id ? "bg-secondary" : ""
                }`}
              >
                {statusIcon(t.status)}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{t.subject}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground capitalize">{t.category} · {t.status}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{new Date(t.created_at).toLocaleDateString()}</p>
                </div>
              </button>
            ))
          ) : (
            <div className="flex flex-col items-center py-12">
              <MessageCircle className="h-8 w-8 text-muted-foreground" />
              <p className="mt-2 text-sm text-muted-foreground">No tickets yet</p>
            </div>
          )}
        </div>

        {/* Chat */}
        <div className="hidden flex-1 flex-col rounded-xl border border-border bg-card md:flex">
          {selectedTicket ? (
            <>
              <div className="border-b border-border p-4">
                <h3 className="font-medium text-foreground">{selectedTicket.subject}</h3>
                <p className="text-xs text-muted-foreground capitalize">{selectedTicket.status} · {selectedTicket.category}</p>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {/* Initial description */}
                <div className="max-w-[80%] rounded-xl bg-secondary p-3">
                  <p className="text-sm text-foreground">{selectedTicket.description}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{new Date(selectedTicket.created_at).toLocaleString()}</p>
                </div>
                {messages.map((m) => (
                  <div key={m.id} className={`flex ${m.is_admin ? "justify-start" : "justify-end"}`}>
                    <div className={`max-w-[80%] rounded-xl p-3 ${m.is_admin ? "bg-secondary" : "bg-primary/20"}`}>
                      <p className="text-xs font-medium text-muted-foreground">{m.is_admin ? "Support" : "You"}</p>
                      <p className="mt-1 text-sm text-foreground">{m.message}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{new Date(m.created_at).toLocaleTimeString()}</p>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
              <div className="border-t border-border p-3">
                <div className="flex gap-2">
                  <input
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                    placeholder="Type a message..."
                    className="flex-1 rounded-full bg-secondary px-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                  />
                  <button onClick={sendMessage} className="rounded-full bg-primary p-2 text-primary-foreground hover:opacity-90">
                    <Send className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center">
              <p className="text-muted-foreground">Select a ticket to view</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudioSupport;
