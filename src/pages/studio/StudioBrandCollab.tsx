import { useState } from "react";
import { Handshake, Search, DollarSign, MessageSquare, Send, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";

const mockBrands = [
  { id: 1, name: "TechGear Pro", category: "Technology", budget: "$500-$2000", status: "open", logo: "🖥️" },
  { id: 2, name: "FitLife Nutrition", category: "Health", budget: "$300-$1000", status: "open", logo: "💪" },
  { id: 3, name: "GameZone", category: "Gaming", budget: "$1000-$5000", status: "open", logo: "🎮" },
  { id: 4, name: "StyleHub", category: "Fashion", budget: "$200-$800", status: "applied", logo: "👗" },
];

const mockDeals = [
  { id: 1, brand: "CloudHost", amount: 1500, status: "active", type: "Sponsored Video" },
  { id: 2, brand: "DevTools Inc", amount: 800, status: "completed", type: "Product Review" },
];

const StudioBrandCollab = () => {
  const [tab, setTab] = useState<"marketplace" | "deals" | "messages">("marketplace");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground">
          <Handshake className="h-6 w-6 text-primary" /> Brand Collaborations
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Find sponsorship deals and manage brand partnerships</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        {(["marketplace", "deals", "messages"] as const).map((t) => (
          <Button key={t} variant={tab === t ? "default" : "outline"} size="sm" onClick={() => setTab(t)} className="capitalize">
            {t === "marketplace" && <Search className="h-4 w-4 mr-1" />}
            {t === "deals" && <DollarSign className="h-4 w-4 mr-1" />}
            {t === "messages" && <MessageSquare className="h-4 w-4 mr-1" />}
            {t === "marketplace" ? "Brand Marketplace" : t === "deals" ? "My Deals" : "Messages"}
          </Button>
        ))}
      </div>

      {tab === "marketplace" && (
        <div className="space-y-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input placeholder="Search brands..." className="w-full rounded-lg border border-border bg-background pl-9 pr-3 py-2 text-sm text-foreground" />
            </div>
            <Button variant="outline" size="icon"><Filter className="h-4 w-4" /></Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {mockBrands.map((brand) => (
              <div key={brand.id} className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{brand.logo}</span>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-foreground truncate">{brand.name}</h3>
                    <p className="text-xs text-muted-foreground">{brand.category} • Budget: {brand.budget}</p>
                  </div>
                </div>
                <Button size="sm" className="mt-3 w-full" variant={brand.status === "applied" ? "secondary" : "default"} disabled={brand.status === "applied"}>
                  {brand.status === "applied" ? "Applied" : "Apply for Deal"}
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "deals" && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-border bg-card p-4 text-center">
              <p className="text-2xl font-bold text-foreground">$2,300</p>
              <p className="text-xs text-muted-foreground">Total Earnings</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4 text-center">
              <p className="text-2xl font-bold text-foreground">1</p>
              <p className="text-xs text-muted-foreground">Active Deals</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4 text-center">
              <p className="text-2xl font-bold text-foreground">1</p>
              <p className="text-xs text-muted-foreground">Completed</p>
            </div>
          </div>
          {mockDeals.map((deal) => (
            <div key={deal.id} className="rounded-xl border border-border bg-card p-4 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-foreground">{deal.brand}</h3>
                <p className="text-xs text-muted-foreground">{deal.type} • ${deal.amount}</p>
              </div>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${deal.status === "active" ? "bg-primary/10 text-primary" : "bg-emerald-500/10 text-emerald-500"}`}>
                {deal.status}
              </span>
            </div>
          ))}
        </div>
      )}

      {tab === "messages" && (
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground/30" />
          <p className="mt-3 text-sm text-muted-foreground">No brand messages yet</p>
          <p className="text-xs text-muted-foreground mt-1">Messages from brands will appear here</p>
        </div>
      )}
    </div>
  );
};

export default StudioBrandCollab;
