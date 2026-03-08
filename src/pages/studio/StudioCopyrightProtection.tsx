import { ShieldAlert, Search, AlertTriangle, FileCheck, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

const mockClaims = [
  { id: 1, video: "My Original Song Cover", claimant: "MusicCorp", status: "pending", date: "2024-03-01" },
  { id: 2, video: "Travel Vlog #12", claimant: "StockMedia", status: "resolved", date: "2024-02-15" },
];

const StudioCopyrightProtection = () => (
  <div className="space-y-6">
    <div>
      <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground">
        <ShieldAlert className="h-6 w-6 text-primary" /> Copyright Protection
      </h1>
      <p className="text-sm text-muted-foreground mt-1">Protect your content and manage copyright claims</p>
    </div>

    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {[
        { label: "Protected Videos", value: "24", icon: FileCheck, color: "text-emerald-500" },
        { label: "Active Claims", value: "1", icon: AlertTriangle, color: "text-amber-500" },
        { label: "Resolved", value: "3", icon: ShieldAlert, color: "text-primary" },
        { label: "Pending Review", value: "1", icon: Clock, color: "text-orange-500" },
      ].map((stat) => (
        <div key={stat.label} className="rounded-xl border border-border bg-card p-4 text-center">
          <stat.icon className={`mx-auto h-5 w-5 ${stat.color}`} />
          <p className="mt-1 text-xl font-bold text-foreground">{stat.value}</p>
          <p className="text-xs text-muted-foreground">{stat.label}</p>
        </div>
      ))}
    </div>

    <div>
      <h2 className="text-lg font-bold text-foreground mb-3">Copyright Claims</h2>
      <div className="space-y-3">
        {mockClaims.map((claim) => (
          <div key={claim.id} className="rounded-xl border border-border bg-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-foreground">{claim.video}</h3>
              <p className="text-xs text-muted-foreground">Claimed by: {claim.claimant} • {claim.date}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${claim.status === "pending" ? "bg-amber-500/10 text-amber-500" : "bg-emerald-500/10 text-emerald-500"}`}>
                {claim.status}
              </span>
              {claim.status === "pending" && <Button size="sm" variant="outline">Dispute</Button>}
            </div>
          </div>
        ))}
      </div>
    </div>

    <div className="rounded-xl border border-border bg-card p-6">
      <h2 className="text-lg font-bold text-foreground mb-2">Submit Copyright Claim</h2>
      <p className="text-xs text-muted-foreground mb-4">Report unauthorized use of your content</p>
      <div className="space-y-3">
        <input placeholder="Your original video URL" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" />
        <input placeholder="Infringing video URL" className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" />
        <textarea placeholder="Describe the infringement..." rows={3} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground resize-none" />
        <Button><ShieldAlert className="h-4 w-4 mr-1" /> Submit Claim</Button>
      </div>
    </div>
  </div>
);

export default StudioCopyrightProtection;
