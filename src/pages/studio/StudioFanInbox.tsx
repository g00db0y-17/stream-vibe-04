import { useState } from "react";
import { Mail, Star, Send, Shield, Search, User } from "lucide-react";
import { Button } from "@/components/ui/button";

const mockMessages = [
  { id: 1, from: "FanUser123", message: "Love your latest video! Can you do a tutorial on Next.js?", time: "1h ago", priority: true, read: false },
  { id: 2, from: "Subscriber_Pro", message: "When is the next live stream happening?", time: "3h ago", priority: true, read: false },
  { id: 3, from: "NewViewer", message: "Great content! Just subscribed 🎉", time: "5h ago", priority: false, read: true },
  { id: 4, from: "TechFan99", message: "Can you review this code snippet?", time: "1d ago", priority: false, read: true },
  { id: 5, from: "RandomUser", message: "Check out this amazing deal...", time: "2d ago", priority: false, read: true },
];

const StudioFanInbox = () => {
  const [filter, setFilter] = useState<"all" | "priority" | "unread">("all");
  const [selectedMsg, setSelectedMsg] = useState<number | null>(null);
  const [reply, setReply] = useState("");

  const filtered = mockMessages.filter((m) => {
    if (filter === "priority") return m.priority;
    if (filter === "unread") return !m.read;
    return true;
  });

  const selected = mockMessages.find((m) => m.id === selectedMsg);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground">
          <Mail className="h-6 w-6 text-primary" /> Fan Message Inbox
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Communicate with your audience</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total Messages", value: "5", icon: Mail },
          { label: "Unread", value: "2", icon: Mail },
          { label: "Priority", value: "2", icon: Star },
          { label: "Spam Filtered", value: "1", icon: Shield },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-3 text-center">
            <p className="text-lg font-bold text-foreground">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-2 flex-wrap">
        {(["all", "priority", "unread"] as const).map((f) => (
          <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} onClick={() => setFilter(f)} className="capitalize">
            {f === "priority" && <Star className="h-4 w-4 mr-1" />}
            {f}
          </Button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        {/* Message list */}
        <div className="space-y-2">
          {filtered.map((m) => (
            <div
              key={m.id}
              onClick={() => setSelectedMsg(m.id)}
              className={`rounded-xl border p-3 cursor-pointer transition-colors ${
                selectedMsg === m.id ? "border-primary bg-primary/5" :
                !m.read ? "border-primary/30 bg-card" : "border-border bg-card hover:border-primary/20"
              }`}
            >
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center">
                  <User className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className={`text-sm truncate ${!m.read ? "font-bold text-foreground" : "font-medium text-foreground"}`}>{m.from}</p>
                    {m.priority && <Star className="h-3 w-3 text-amber-500 shrink-0" />}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{m.message}</p>
                </div>
                <span className="text-[10px] text-muted-foreground shrink-0">{m.time}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Message detail */}
        {selected ? (
          <div className="rounded-xl border border-border bg-card p-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-foreground">{selected.from}</p>
                <p className="text-xs text-muted-foreground">{selected.time}</p>
              </div>
            </div>
            <p className="text-sm text-foreground">{selected.message}</p>
            <div className="flex gap-2">
              <input
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder="Type your reply..."
                className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
              />
              <Button size="icon"><Send className="h-4 w-4" /></Button>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-border bg-card p-8 text-center hidden lg:flex flex-col items-center justify-center">
            <Mail className="h-12 w-12 text-muted-foreground/30" />
            <p className="mt-3 text-sm text-muted-foreground">Select a message to read</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudioFanInbox;
