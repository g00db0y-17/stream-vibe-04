import { useState } from "react";
import { Bell, Send } from "lucide-react";
import { toast } from "sonner";

const AdminMassNotifications = () => {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [target, setTarget] = useState("all");
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!title || !message) return toast.error("Title and message required");
    setSending(true);
    // Simulate sending - in production this would use a backend function
    await new Promise(r => setTimeout(r, 1500));
    toast.success(`Notification sent to ${target === "all" ? "all users" : target}`);
    setTitle(""); setMessage("");
    setSending(false);
  };

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Mass Notifications</h1>
      <p className="mt-1 text-sm text-muted-foreground">Send notifications to all users or specific groups</p>

      <div className="mt-6 max-w-2xl rounded-xl border border-border bg-card p-6 space-y-5">
        <div className="flex items-center gap-3 rounded-lg bg-primary/10 p-3">
          <Bell className="h-5 w-5 text-primary" />
          <p className="text-sm text-foreground">This will send a notification to the selected user group</p>
        </div>

        <div>
          <label className="text-sm font-semibold text-foreground mb-1.5 block">Target Audience</label>
          <select value={target} onChange={e => setTarget(e.target.value)} className="w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary">
            <option value="all">All Users</option>
            <option value="subscribers">Subscribers Only</option>
            <option value="creators">Creators Only</option>
            <option value="monetized">Monetized Users</option>
          </select>
        </div>

        <div>
          <label className="text-sm font-semibold text-foreground mb-1.5 block">Notification Title</label>
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Enter title" className="w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
        </div>

        <div>
          <label className="text-sm font-semibold text-foreground mb-1.5 block">Message</label>
          <textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="Write your notification message..." rows={4} className="w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
        </div>

        <button onClick={handleSend} disabled={sending} className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
          <Send className="h-4 w-4" /> {sending ? "Sending..." : "Send Notification"}
        </button>
      </div>
    </div>
  );
};

export default AdminMassNotifications;