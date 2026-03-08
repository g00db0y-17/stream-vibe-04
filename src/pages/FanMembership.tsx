import { useState } from "react";
import { Crown, ArrowLeft, Star, Lock, Users, Video, Award, DollarSign } from "lucide-react";
import { Link } from "react-router-dom";
import Layout from "@/components/Layout";

const TIERS = [
  {
    name: "Fan",
    price: "$2.99/mo",
    color: "border-sky-500/40 bg-sky-500/5",
    badge: "💙",
    perks: ["Fan badge on comments", "Ad-free viewing", "Early access to videos"],
  },
  {
    name: "Super Fan",
    price: "$9.99/mo",
    color: "border-amber-500/40 bg-amber-500/5",
    badge: "⭐",
    perks: ["All Fan perks", "Exclusive members-only videos", "Monthly live Q&A", "Custom emoji in chat"],
  },
  {
    name: "VIP",
    price: "$24.99/mo",
    color: "border-violet-500/40 bg-violet-500/5",
    badge: "👑",
    perks: ["All Super Fan perks", "Private Discord/group access", "1-on-1 video call monthly", "Behind the scenes content", "Credits in videos"],
  },
];

const FanMembership = () => {
  const [selectedTier, setSelectedTier] = useState<string | null>(null);

  return (
    <Layout>
      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="flex items-center gap-3 mb-6">
          <Link to="/" className="rounded-full p-2 hover:bg-secondary">
            <ArrowLeft className="h-5 w-5 text-muted-foreground" />
          </Link>
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground">
              <Crown className="h-7 w-7 text-primary" /> Fan Membership
            </h1>
            <p className="text-sm text-muted-foreground">
              Join exclusive creator communities and unlock premium content
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-border bg-card p-4 text-center">
            <Users className="mx-auto h-6 w-6 text-primary" />
            <p className="mt-1 text-xl font-bold text-foreground">0</p>
            <p className="text-xs text-muted-foreground">Active Memberships</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 text-center">
            <Video className="mx-auto h-6 w-6 text-amber-500" />
            <p className="mt-1 text-xl font-bold text-foreground">0</p>
            <p className="text-xs text-muted-foreground">Exclusive Videos</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 text-center">
            <Award className="mx-auto h-6 w-6 text-emerald-500" />
            <p className="mt-1 text-xl font-bold text-foreground">0</p>
            <p className="text-xs text-muted-foreground">Badges Earned</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 text-center">
            <DollarSign className="mx-auto h-6 w-6 text-violet-500" />
            <p className="mt-1 text-xl font-bold text-foreground">$0</p>
            <p className="text-xs text-muted-foreground">Total Spent</p>
          </div>
        </div>

        {/* Tier cards */}
        <h2 className="mt-8 text-lg font-bold text-foreground">Membership Tiers</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`rounded-2xl border-2 p-6 transition-all hover:shadow-lg cursor-pointer ${
                selectedTier === tier.name
                  ? tier.color + " shadow-lg scale-[1.02]"
                  : "border-border bg-card hover:border-primary/20"
              }`}
              onClick={() => setSelectedTier(tier.name)}
            >
              <div className="text-center">
                <span className="text-4xl">{tier.badge}</span>
                <h3 className="mt-2 text-lg font-bold text-foreground">{tier.name}</h3>
                <p className="text-2xl font-extrabold text-primary mt-1">{tier.price}</p>
              </div>
              <ul className="mt-4 space-y-2">
                {tier.perks.map((perk) => (
                  <li key={perk} className="flex items-start gap-2 text-xs text-muted-foreground">
                    <Star className="h-3.5 w-3.5 shrink-0 text-primary mt-0.5" />
                    {perk}
                  </li>
                ))}
              </ul>
              <button
                className={`mt-5 w-full rounded-full py-2.5 text-sm font-semibold transition-colors ${
                  selectedTier === tier.name
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-foreground hover:bg-muted"
                }`}
              >
                {selectedTier === tier.name ? "Selected" : "Choose Plan"}
              </button>
            </div>
          ))}
        </div>

        {/* Exclusive content */}
        <h2 className="mt-8 text-lg font-bold text-foreground">Members-Only Content</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="relative aspect-video bg-secondary flex items-center justify-center">
                <Lock className="h-10 w-10 text-muted-foreground/40" />
                <div className="absolute top-2 left-2">
                  <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white">
                    MEMBERS ONLY
                  </span>
                </div>
              </div>
              <div className="p-3">
                <p className="text-sm font-semibold text-foreground">Exclusive Content #{i}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Join a membership to unlock this content
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default FanMembership;
