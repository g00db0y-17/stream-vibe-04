import { useState } from "react";
import { Users, Search, Send, UserPlus, Film, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";

const mockCreators = [
  { id: 1, name: "TechGuru", subs: "120K", category: "Technology", avatar: "🧑‍💻" },
  { id: 2, name: "CookingQueen", subs: "85K", category: "Food", avatar: "👩‍🍳" },
  { id: 3, name: "GamerX", subs: "200K", category: "Gaming", avatar: "🎮" },
  { id: 4, name: "FitnessMax", subs: "50K", category: "Fitness", avatar: "🏋️" },
];

const mockRequests = [
  { id: 1, from: "MusicVibes", type: "Joint Video", status: "pending" },
  { id: 2, from: "TravelBuddy", type: "Shared Project", status: "accepted" },
];

const StudioCreatorCollab = () => {
  const [tab, setTab] = useState<"discover" | "requests" | "projects">("discover");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground">
          <Users className="h-6 w-6 text-primary" /> Creator Collaboration
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Find collaborators and create content together</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        {(["discover", "requests", "projects"] as const).map((t) => (
          <Button key={t} variant={tab === t ? "default" : "outline"} size="sm" onClick={() => setTab(t)} className="capitalize">
            {t === "discover" && <Search className="h-4 w-4 mr-1" />}
            {t === "requests" && <Send className="h-4 w-4 mr-1" />}
            {t === "projects" && <Film className="h-4 w-4 mr-1" />}
            {t}
          </Button>
        ))}
      </div>

      {tab === "discover" && (
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input placeholder="Search creators..." className="w-full rounded-lg border border-border bg-background pl-9 pr-3 py-2 text-sm text-foreground" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {mockCreators.map((c) => (
              <div key={c.id} className="rounded-xl border border-border bg-card p-4 flex items-center gap-3">
                <span className="text-3xl">{c.avatar}</span>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-foreground">{c.name}</h3>
                  <p className="text-xs text-muted-foreground">{c.category} • {c.subs} subscribers</p>
                </div>
                <Button size="sm"><UserPlus className="h-4 w-4" /></Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "requests" && (
        <div className="space-y-3">
          {mockRequests.map((r) => (
            <div key={r.id} className="rounded-xl border border-border bg-card p-4 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-foreground">{r.from}</h3>
                <p className="text-xs text-muted-foreground">{r.type}</p>
              </div>
              <div className="flex gap-2">
                {r.status === "pending" ? (
                  <>
                    <Button size="sm">Accept</Button>
                    <Button size="sm" variant="outline">Decline</Button>
                  </>
                ) : (
                  <span className="rounded-full bg-emerald-500/10 text-emerald-500 px-2.5 py-0.5 text-xs font-medium">{r.status}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "projects" && (
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <Film className="mx-auto h-12 w-12 text-muted-foreground/30" />
          <p className="mt-3 text-sm text-muted-foreground">No collaborative projects yet</p>
          <Button className="mt-3" size="sm">Start a Project</Button>
        </div>
      )}
    </div>
  );
};

export default StudioCreatorCollab;
