import { useState } from "react";
import { Users, Crown, MessageCircle, Award, Lock, Plus, Settings } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const mockMembers = [
  { id: "1", name: "Alex Fan", badge: "🥇 Gold", joined: "2026-01-15", messages: 45 },
  { id: "2", name: "Sarah K", badge: "🥈 Silver", joined: "2026-02-01", messages: 23 },
  { id: "3", name: "Mike R", badge: "🥉 Bronze", joined: "2026-03-01", messages: 8 },
];

const StudioFanClub = () => {
  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Fan Club & Community</h1>
      <p className="mt-1 text-sm text-muted-foreground">Build exclusive communities for your loyal followers</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Total Members</p>
          <p className="mt-1 text-2xl font-bold text-foreground">156</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Active Today</p>
          <p className="mt-1 text-2xl font-bold text-foreground">23</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Messages Today</p>
          <p className="mt-1 text-2xl font-bold text-foreground">89</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Exclusive Posts</p>
          <p className="mt-1 text-2xl font-bold text-foreground">12</p>
        </div>
      </div>

      <Tabs defaultValue="members" className="mt-6">
        <TabsList className="bg-secondary">
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="exclusive">Exclusive Content</TabsTrigger>
          <TabsTrigger value="chat">Chat Rooms</TabsTrigger>
          <TabsTrigger value="badges">Badges</TabsTrigger>
        </TabsList>

        <TabsContent value="members" className="mt-4">
          <div className="rounded-xl border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-secondary/50">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Member</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden sm:table-cell">Badge</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden sm:table-cell">Joined</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Messages</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {mockMembers.map((m) => (
                  <tr key={m.id}>
                    <td className="px-4 py-3 font-medium text-foreground">{m.name}</td>
                    <td className="px-4 py-3 text-foreground hidden sm:table-cell">{m.badge}</td>
                    <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">{m.joined}</td>
                    <td className="px-4 py-3 text-foreground">{m.messages}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="exclusive" className="mt-4">
          <div className="flex flex-col items-center py-12">
            <Lock className="h-12 w-12 text-muted-foreground" />
            <h2 className="mt-4 font-heading text-lg font-bold text-foreground">Create Exclusive Content</h2>
            <p className="mt-2 max-w-md text-center text-sm text-muted-foreground">Post exclusive videos, behind-the-scenes content, and early access for your fan club members.</p>
            <button className="mt-4 flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
              <Plus className="h-4 w-4" /> Create Post
            </button>
          </div>
        </TabsContent>

        <TabsContent value="chat" className="mt-4">
          <div className="space-y-3">
            {["General Chat", "VIP Lounge", "Feedback Corner"].map((room) => (
              <div key={room} className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <MessageCircle className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{room}</p>
                    <p className="text-xs text-muted-foreground">12 members online</p>
                  </div>
                </div>
                <button className="rounded-full border border-border px-4 py-1.5 text-xs font-medium text-foreground hover:bg-secondary">Enter</button>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="badges" className="mt-4">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { name: "Gold Member", icon: "🥇", requirement: "6+ months membership" },
              { name: "Silver Member", icon: "🥈", requirement: "3+ months membership" },
              { name: "Bronze Member", icon: "🥉", requirement: "New member" },
              { name: "Top Contributor", icon: "⭐", requirement: "100+ messages" },
              { name: "Early Supporter", icon: "💎", requirement: "First 50 members" },
              { name: "Super Fan", icon: "❤️", requirement: "Attended 5+ live streams" },
            ].map((badge) => (
              <div key={badge.name} className="rounded-xl border border-border bg-card p-4 text-center">
                <span className="text-3xl">{badge.icon}</span>
                <p className="mt-2 font-semibold text-foreground">{badge.name}</p>
                <p className="mt-1 text-xs text-muted-foreground">{badge.requirement}</p>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default StudioFanClub;
