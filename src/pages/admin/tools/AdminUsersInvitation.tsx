import { useState } from "react";
import { UserPlus, Send } from "lucide-react";
import { toast } from "sonner";

const AdminUsersInvitation = () => {
  const [emails, setEmails] = useState("");
  const [message, setMessage] = useState("You are invited to join our video platform! Click the link below to create your account.");
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    const emailList = emails.split(/[,\n]/).map(e => e.trim()).filter(Boolean);
    if (emailList.length === 0) return toast.error("Enter at least one email");
    setSending(true);
    await new Promise(r => setTimeout(r, 1500));
    toast.success(`Invitation sent to ${emailList.length} email(s)`);
    setEmails("");
    setSending(false);
  };

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Users Invitation</h1>
      <p className="mt-1 text-sm text-muted-foreground">Invite users via email</p>

      <div className="mt-6 max-w-2xl rounded-xl border border-border bg-card p-6 space-y-5">
        <div className="flex items-center gap-3 rounded-lg bg-primary/10 p-3">
          <UserPlus className="h-5 w-5 text-primary" />
          <p className="text-sm text-foreground">Enter email addresses separated by commas or new lines</p>
        </div>

        <div>
          <label className="text-sm font-semibold text-foreground mb-1.5 block">Email Addresses</label>
          <textarea value={emails} onChange={e => setEmails(e.target.value)} placeholder="user1@example.com, user2@example.com" rows={4} className="w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground font-mono focus:outline-none focus:ring-1 focus:ring-primary" />
        </div>

        <div>
          <label className="text-sm font-semibold text-foreground mb-1.5 block">Invitation Message</label>
          <textarea value={message} onChange={e => setMessage(e.target.value)} rows={3} className="w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
        </div>

        <button onClick={handleSend} disabled={sending} className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
          <Send className="h-4 w-4" /> {sending ? "Sending..." : "Send Invitations"}
        </button>
      </div>
    </div>
  );
};

export default AdminUsersInvitation;