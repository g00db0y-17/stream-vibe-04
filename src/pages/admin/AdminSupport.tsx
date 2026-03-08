import { useState, useEffect, useRef } from "react";
import { Send, MessageCircle, Clock, CheckCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const AdminSupport = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<any[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    supabase.from("support_tickets").select("*").order("updated_at", { ascending: false }).then(({ data }) => {
      setTickets(data || []);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!selectedTicket) return;
    supabase.from("support_messages").select("*").eq("ticket_id", selectedTicket.id).order("created_at", { ascending: true }).then(({ data }) => {
      setMessages(data || []);
    });

    const channel = supabase
      .channel(`admin-support-${selectedTicket.id}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "support_messages", filter: `ticket_id=eq.${selectedTicket.id}` }, (payload) => {
        setMessages((prev) => [...prev, payload.new]);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [selectedTicket]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const sendMessage = async () => {
    if (!user || !selectedTicket || !newMessage.trim()) return;
    const { error } = await supabase.from("support_messages").insert({
      ticket_id: selectedTicket.id,
      sender_id: user.id,
      message: newMessage.trim(),
      is_admin: true,
    });
    if (!error) setNewMessage("");
    else toast.error("Failed to send");
  };

  const updateTicketStatus = async (ticketId: string, status: string) => {
    await supabase.from("support_tickets").update({ status } as any).eq("id", ticketId);
    setTickets((prev) => prev.map((t) => (t.id === ticketId ? { ...t, status } : t)));
    if (selectedTicket?.id === ticketId) setSelectedTicket({ ...selectedTicket, status });
    toast.success(`Ticket ${status}`);
  };

  if (loading) return <div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>;

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Support Management</h1>
      <p className="mt-1 text-sm text-muted-foreground">{tickets.length} total tickets</p>

      <div className="mt-6 flex gap-4" style={{ height: "calc(100vh - 220px)" }}>
        {/* Ticket list */}
        <div className="w-80 shrink-0 overflow-y-auto rounded-xl border border-border bg-card">
          {tickets.map((t) => (
            <button
              key={t.id}
              onClick={() => setSelectedTicket(t)}
              className={`flex w-full items-start gap-3 border-b border-border p-4 text-left hover:bg-secondary ${
                selectedTicket?.id === t.id ? "bg-secondary" : ""
              }`}
            >
              {t.status === "open" ? <Clock className="mt-0.5 h-4 w-4 text-blue-400" /> : <CheckCircle className="mt-0.5 h-4 w-4 text-green-400" />}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">{t.subject}</p>
                <p className="text-xs text-muted-foreground capitalize">{t.category} · {t.status}</p>
                <p className="text-xs text-muted-foreground">{t.user_id.slice(0, 8)}...</p>
              </div>
            </button>
          ))}
        </div>

        {/* Chat */}
        <div className="flex flex-1 flex-col rounded-xl border border-border bg-card">
          {selectedTicket ? (
            <>
              <div className="flex items-center justify-between border-b border-border p-4">
                <div>
                  <h3 className="font-medium text-foreground">{selectedTicket.subject}</h3>
                  <p className="text-xs text-muted-foreground capitalize">{selectedTicket.status} · {selectedTicket.category}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => updateTicketStatus(selectedTicket.id, "in_progress")} className="rounded-full bg-yellow-500/20 px-3 py-1 text-xs text-yellow-400">In Progress</button>
                  <button onClick={() => updateTicketStatus(selectedTicket.id, "resolved")} className="rounded-full bg-green-500/20 px-3 py-1 text-xs text-green-400">Resolve</button>
                  <button onClick={() => updateTicketStatus(selectedTicket.id, "closed")} className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">Close</button>
                </div>
              </div>
              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                <div className="max-w-[80%] rounded-xl bg-secondary p-3">
                  <p className="text-sm text-foreground">{selectedTicket.description}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{new Date(selectedTicket.created_at).toLocaleString()}</p>
                </div>
                {messages.map((m) => (
                  <div key={m.id} className={`flex ${m.is_admin ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[80%] rounded-xl p-3 ${m.is_admin ? "bg-primary/20" : "bg-secondary"}`}>
                      <p className="text-xs font-medium text-muted-foreground">{m.is_admin ? "Admin" : "User"}</p>
                      <p className="mt-1 text-sm text-foreground">{m.message}</p>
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
                    placeholder="Reply as admin..."
                    className="flex-1 rounded-full bg-secondary px-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                  />
                  <button onClick={sendMessage} className="rounded-full bg-primary p-2 text-primary-foreground">
                    <Send className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center"><p className="text-muted-foreground">Select a ticket</p></div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminSupport;
