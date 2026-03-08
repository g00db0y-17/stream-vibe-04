import { useState, useEffect } from "react";
import { Users, Film, DollarSign, Shield } from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";

const AdminDashboard = () => {
  const [stats, setStats] = useState({ users: 0, videos: 0, strikes: 0, tickets: 0 });

  useEffect(() => {
    const fetch = async () => {
      const [profilesRes, videosRes, strikesRes, ticketsRes] = await Promise.all([
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("videos").select("id", { count: "exact", head: true }),
        supabase.from("copyright_strikes").select("id", { count: "exact", head: true }),
        supabase.from("support_tickets").select("id", { count: "exact", head: true }),
      ]);
      setStats({
        users: profilesRes.count || 0,
        videos: videosRes.count || 0,
        strikes: strikesRes.count || 0,
        tickets: ticketsRes.count || 0,
      });
    };
    fetch();
  }, []);

  const cards = [
    { label: "Total Users", value: stats.users, icon: Users, color: "text-blue-400" },
    { label: "Total Videos", value: stats.videos, icon: Film, color: "text-green-400" },
    { label: "Copyright Strikes", value: stats.strikes, icon: Shield, color: "text-destructive" },
    { label: "Support Tickets", value: stats.tickets, icon: DollarSign, color: "text-yellow-400" },
  ];

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Admin Dashboard</h1>
      <p className="mt-1 text-sm text-muted-foreground">Platform overview</p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c, i) => (
          <motion.div
            key={c.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="rounded-xl border border-border bg-card p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{c.label}</p>
              <c.icon className={`h-5 w-5 ${c.color}`} />
            </div>
            <p className="mt-2 text-2xl font-bold text-foreground">{c.value.toLocaleString()}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default AdminDashboard;
