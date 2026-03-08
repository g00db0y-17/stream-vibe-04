import { useState } from "react";
import { Handshake, Search, DollarSign, BarChart3, Send, Eye, TrendingUp, Filter } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const mockCampaigns = [
  { id: "1", brand: "TechGear Pro", category: "Technology", budget: "$500 - $2,000", deadline: "2026-04-15", description: "Looking for tech reviewers to showcase our new wireless headphones.", status: "open" },
  { id: "2", brand: "FitLife Nutrition", category: "Health & Fitness", budget: "$300 - $1,000", deadline: "2026-04-20", description: "Seeking fitness creators for protein supplement promotion.", status: "open" },
  { id: "3", brand: "GameZone", category: "Gaming", budget: "$1,000 - $5,000", deadline: "2026-05-01", description: "Partner with gaming creators for new console launch campaign.", status: "open" },
];

const myProposals = [
  { id: "1", brand: "TechGear Pro", campaign: "Wireless Headphones Review", amount: "$800", status: "pending", submitted: "2026-03-05" },
  { id: "2", brand: "StyleHub", campaign: "Summer Collection Showcase", amount: "$1,200", status: "accepted", submitted: "2026-02-28" },
];

const StudioSponsorMarketplace = () => {
  const [search, setSearch] = useState("");

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Sponsorship Marketplace</h1>
      <p className="mt-1 text-sm text-muted-foreground">Connect with brands for sponsorship deals</p>

      <Tabs defaultValue="browse" className="mt-6">
        <TabsList className="bg-secondary">
          <TabsTrigger value="browse">Browse Campaigns</TabsTrigger>
          <TabsTrigger value="proposals">My Proposals</TabsTrigger>
          <TabsTrigger value="deals">Active Deals</TabsTrigger>
          <TabsTrigger value="earnings">Earnings</TabsTrigger>
        </TabsList>

        <TabsContent value="browse" className="mt-4 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search campaigns..." className="w-full rounded-lg border border-border bg-background pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
            </div>
            <button className="flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm text-muted-foreground hover:bg-secondary">
              <Filter className="h-4 w-4" /> Filter
            </button>
          </div>

          <div className="grid gap-4">
            {mockCampaigns.filter(c => c.brand.toLowerCase().includes(search.toLowerCase()) || c.description.toLowerCase().includes(search.toLowerCase())).map((campaign) => (
              <div key={campaign.id} className="rounded-xl border border-border bg-card p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <Handshake className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground">{campaign.brand}</h3>
                        <span className="text-xs text-muted-foreground">{campaign.category}</span>
                      </div>
                    </div>
                    <p className="mt-3 text-sm text-muted-foreground">{campaign.description}</p>
                    <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><DollarSign className="h-3 w-3" /> {campaign.budget}</span>
                      <span>Deadline: {campaign.deadline}</span>
                    </div>
                  </div>
                  <button className="flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90">
                    <Send className="h-3.5 w-3.5" /> Apply
                  </button>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="proposals" className="mt-4">
          <div className="rounded-xl border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-secondary/50">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Brand</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden sm:table-cell">Campaign</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Amount</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {myProposals.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-medium text-foreground">{p.brand}</td>
                    <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">{p.campaign}</td>
                    <td className="px-4 py-3 text-foreground">{p.amount}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${p.status === "accepted" ? "bg-green-500/10 text-green-500" : "bg-yellow-500/10 text-yellow-500"}`}>
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="deals" className="mt-4">
          <div className="flex flex-col items-center py-16">
            <Handshake className="h-16 w-16 text-muted-foreground" />
            <h2 className="mt-4 font-heading text-lg font-bold text-foreground">No active deals yet</h2>
            <p className="mt-2 max-w-md text-center text-sm text-muted-foreground">Once your proposals are accepted, active sponsorship deals will appear here with management tools.</p>
          </div>
        </TabsContent>

        <TabsContent value="earnings" className="mt-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-border bg-card p-5">
              <p className="text-sm text-muted-foreground">Total Earnings</p>
              <p className="mt-1 text-2xl font-bold text-foreground">$1,200</p>
              <p className="mt-1 flex items-center gap-1 text-xs text-green-500"><TrendingUp className="h-3 w-3" /> +$1,200 this month</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-5">
              <p className="text-sm text-muted-foreground">Active Campaigns</p>
              <p className="mt-1 text-2xl font-bold text-foreground">1</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-5">
              <p className="text-sm text-muted-foreground">Completed Deals</p>
              <p className="mt-1 text-2xl font-bold text-foreground">0</p>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default StudioSponsorMarketplace;
