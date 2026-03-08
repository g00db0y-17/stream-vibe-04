import { useState, useEffect } from "react";
import { Users, Film, DollarSign, Shield, Eye, ThumbsUp, ThumbsDown, MessageSquare, Bookmark, TrendingUp, UserPlus } from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell } from "recharts";

const monthLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    users: 0, videos: 0, strikes: 0, tickets: 0,
    totalViews: 0, totalLikes: 0, subscriptions: 0, monetizedUsers: 0,
    totalEarnings: 0, payments: 0,
  });
  const [recentVideos, setRecentVideos] = useState<any[]>([]);
  const [recentUsers, setRecentUsers] = useState<any[]>([]);

  useEffect(() => {
    const fetch = async () => {
      const [
        profilesRes, videosRes, strikesRes, ticketsRes,
        videosDataRes, subsRes, monRes, paymentsRes,
        recentVidsRes, recentUsersRes
      ] = await Promise.all([
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("videos").select("id", { count: "exact", head: true }),
        supabase.from("copyright_strikes").select("id", { count: "exact", head: true }),
        supabase.from("support_tickets").select("id", { count: "exact", head: true }),
        supabase.from("videos").select("views, likes"),
        supabase.from("channel_subscriptions").select("id", { count: "exact", head: true }),
        supabase.from("monetization").select("total_earnings, is_monetized"),
        supabase.from("payments").select("amount"),
        supabase.from("videos").select("*").order("created_at", { ascending: false }).limit(5),
        supabase.from("profiles").select("*").order("created_at", { ascending: false }).limit(5),
      ]);

      const videosData = videosDataRes.data || [];
      const totalViews = videosData.reduce((s, v) => s + (v.views || 0), 0);
      const totalLikes = videosData.reduce((s, v) => s + (v.likes || 0), 0);
      const monData = monRes.data || [];
      const totalEarnings = monData.reduce((s, m) => s + Number(m.total_earnings || 0), 0);
      const monetizedUsers = monData.filter((m) => m.is_monetized).length;
      const totalPayments = (paymentsRes.data || []).reduce((s, p) => s + Number(p.amount || 0), 0);

      setStats({
        users: profilesRes.count || 0,
        videos: videosRes.count || 0,
        strikes: strikesRes.count || 0,
        tickets: ticketsRes.count || 0,
        totalViews,
        totalLikes,
        subscriptions: subsRes.count || 0,
        monetizedUsers,
        totalEarnings,
        payments: totalPayments,
      });
      setRecentVideos(recentVidsRes.data || []);
      setRecentUsers(recentUsersRes.data || []);
    };
    fetch();
  }, []);

  // Mock chart data based on real stats
  const usersChartData = monthLabels.map((m, i) => ({
    name: m,
    users: Math.max(0, Math.round(stats.users * (0.3 + Math.random() * 0.7) * ((i + 1) / 12))),
  }));

  const videosChartData = monthLabels.map((m, i) => ({
    name: m,
    videos: Math.max(0, Math.round(stats.videos * (0.2 + Math.random() * 0.8) * ((i + 1) / 12))),
  }));

  const categoryData = [
    { name: "Entertainment", value: 35 },
    { name: "Education", value: 25 },
    { name: "Gaming", value: 20 },
    { name: "Music", value: 12 },
    { name: "Other", value: 8 },
  ];
  const COLORS = ["hsl(var(--primary))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))", "hsl(var(--chart-5))"];

  const statCards = [
    { label: "TOTAL VIDEOS", value: stats.videos, icon: Film, color: "text-blue-400", bg: "bg-blue-500/20" },
    { label: "TOTAL VIDEO VIEWS", value: stats.totalViews, icon: Eye, color: "text-cyan-400", bg: "bg-cyan-500/20" },
    { label: "TOTAL USERS", value: stats.users, icon: Users, color: "text-yellow-400", bg: "bg-yellow-500/20" },
    { label: "TOTAL SUBSCRIPTIONS", value: stats.subscriptions, icon: UserPlus, color: "text-pink-400", bg: "bg-pink-500/20" },
    { label: "TOTAL VIDEO LIKES", value: stats.totalLikes, icon: ThumbsUp, color: "text-green-400", bg: "bg-green-500/20" },
    { label: "COPYRIGHT STRIKES", value: stats.strikes, icon: Shield, color: "text-red-400", bg: "bg-red-500/20" },
    { label: "SUPPORT TICKETS", value: stats.tickets, icon: MessageSquare, color: "text-purple-400", bg: "bg-purple-500/20" },
    { label: "MONETIZED USERS", value: stats.monetizedUsers, icon: DollarSign, color: "text-emerald-400", bg: "bg-emerald-500/20" },
    { label: "TOTAL EARNINGS", value: `$${stats.totalEarnings.toFixed(0)}`, icon: DollarSign, color: "text-amber-400", bg: "bg-amber-500/20" },
    { label: "TOTAL PAYMENTS", value: `$${stats.payments.toFixed(0)}`, icon: DollarSign, color: "text-teal-400", bg: "bg-teal-500/20" },
  ];

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Welcome back, <span className="text-primary">{user?.email?.split("@")[0]}</span>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">Here's what's happening on your platform today.</p>
        </div>
        <span className="rounded-full border border-border bg-card px-4 py-1.5 text-xs font-medium text-muted-foreground">
          {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long" })}
        </span>
      </div>

      {/* Stat Cards */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {statCards.map((c, i) => (
          <motion.div
            key={c.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className="rounded-xl border border-border bg-card p-4"
          >
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{c.label}</p>
            <div className="mt-2 flex items-center gap-2">
              <div className={`flex h-8 w-8 items-center justify-center rounded-full ${c.bg}`}>
                <c.icon className={`h-4 w-4 ${c.color}`} />
              </div>
              <p className="text-xl font-bold text-foreground">
                {typeof c.value === "number" ? c.value.toLocaleString() : c.value}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Users Chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="rounded-xl border border-border bg-card p-5">
          <h3 className="font-heading text-sm font-bold text-foreground">Users Growth</h3>
          <p className="text-xs text-muted-foreground">Monthly user registrations</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={usersChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <Tooltip
                  contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: "hsl(var(--foreground))" }}
                />
                <Area type="monotone" dataKey="users" stroke="hsl(var(--primary))" fill="hsl(var(--primary) / 0.2)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Videos Chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="rounded-xl border border-border bg-card p-5">
          <h3 className="font-heading text-sm font-bold text-foreground">Videos Uploads</h3>
          <p className="text-xs text-muted-foreground">Monthly video uploads</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={videosChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <Tooltip
                  contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: "hsl(var(--foreground))" }}
                />
                <Bar dataKey="videos" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Bottom Row */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Category Pie */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
          className="rounded-xl border border-border bg-card p-5">
          <h3 className="font-heading text-sm font-bold text-foreground">Video Categories</h3>
          <div className="mt-4 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Recent Videos */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
          className="rounded-xl border border-border bg-card p-5">
          <h3 className="font-heading text-sm font-bold text-foreground">Recent Videos</h3>
          <div className="mt-3 space-y-2">
            {recentVideos.map((v) => (
              <div key={v.id} className="flex items-center gap-3 rounded-lg bg-secondary/50 p-2">
                <div className="h-10 w-16 shrink-0 overflow-hidden rounded bg-muted">
                  {v.thumbnail_url && <img src={v.thumbnail_url} alt="" className="h-full w-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-foreground">{v.title}</p>
                  <p className="text-[10px] text-muted-foreground">{v.views} views · {v.status}</p>
                </div>
              </div>
            ))}
            {recentVideos.length === 0 && <p className="text-xs text-muted-foreground">No videos yet</p>}
          </div>
        </motion.div>

        {/* Recent Users */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}
          className="rounded-xl border border-border bg-card p-5">
          <h3 className="font-heading text-sm font-bold text-foreground">Recent Users</h3>
          <div className="mt-3 space-y-2">
            {recentUsers.map((u) => (
              <div key={u.id} className="flex items-center gap-3 rounded-lg bg-secondary/50 p-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                  {(u.display_name || "U")[0].toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-foreground">{u.display_name || "Unknown"}</p>
                  <p className="text-[10px] text-muted-foreground">Joined {new Date(u.created_at).toLocaleDateString()}</p>
                </div>
                {u.is_verified && <span className="text-[10px] text-blue-400">✓ Verified</span>}
              </div>
            ))}
            {recentUsers.length === 0 && <p className="text-xs text-muted-foreground">No users yet</p>}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminDashboard;
