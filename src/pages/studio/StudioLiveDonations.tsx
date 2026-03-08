import { Heart, DollarSign, MessageSquare, TrendingUp, Zap } from "lucide-react";

const mockDonations = [
  { id: 1, donor: "CoolFan123", amount: 25, message: "Amazing stream! Keep it up! 🔥", time: "2 min ago", type: "super_chat" },
  { id: 2, donor: "TechLover", amount: 50, message: "Best tutorial ever!", time: "5 min ago", type: "donation" },
  { id: 3, donor: "Anonymous", amount: 10, message: "", time: "12 min ago", type: "donation" },
  { id: 4, donor: "ProGamer99", amount: 100, message: "You deserve this! 💯", time: "20 min ago", type: "super_chat" },
];

const StudioLiveDonations = () => (
  <div className="space-y-6">
    <div>
      <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground">
        <Heart className="h-6 w-6 text-primary" /> Live Donations & Super Chat
      </h1>
      <p className="text-sm text-muted-foreground mt-1">Track donations and highlighted messages from your live streams</p>
    </div>

    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {[
        { label: "Total Donations", value: "$185", icon: DollarSign, color: "text-emerald-500" },
        { label: "Super Chats", value: "2", icon: Zap, color: "text-amber-500" },
        { label: "Regular Donations", value: "2", icon: Heart, color: "text-pink-500" },
        { label: "Top Donation", value: "$100", icon: TrendingUp, color: "text-primary" },
      ].map((stat) => (
        <div key={stat.label} className="rounded-xl border border-border bg-card p-4 text-center">
          <stat.icon className={`mx-auto h-5 w-5 ${stat.color}`} />
          <p className="mt-1 text-xl font-bold text-foreground">{stat.value}</p>
          <p className="text-xs text-muted-foreground">{stat.label}</p>
        </div>
      ))}
    </div>

    <div>
      <h2 className="text-lg font-bold text-foreground mb-3">Recent Donations</h2>
      <div className="space-y-3">
        {mockDonations.map((d) => (
          <div key={d.id} className={`rounded-xl border p-4 ${d.type === "super_chat" ? "border-amber-500/30 bg-amber-500/5" : "border-border bg-card"}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                  {d.donor[0]}
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{d.donor}</p>
                  <p className="text-xs text-muted-foreground">{d.time}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {d.type === "super_chat" && <Zap className="h-4 w-4 text-amber-500" />}
                <span className="text-lg font-bold text-emerald-500">${d.amount}</span>
              </div>
            </div>
            {d.message && (
              <p className="mt-2 text-sm text-muted-foreground flex items-start gap-1.5">
                <MessageSquare className="h-3.5 w-3.5 mt-0.5 shrink-0" /> {d.message}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default StudioLiveDonations;
