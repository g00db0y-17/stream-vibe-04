import { useState, useEffect } from "react";
import { Shield, Ban, CheckCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const AdminUsers = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
      setUsers(data || []);
      setLoading(false);
    };
    fetch();
  }, []);

  const banUser = async (userId: string) => {
    if (!confirm("Ban this user?")) return;
    const { error } = await supabase.from("channel_bans").insert({ user_id: userId, reason: "Banned by admin" });
    if (!error) toast.success("User banned");
    else toast.error("Failed to ban user");
  };

  const unbanUser = async (userId: string) => {
    const { error } = await supabase
      .from("channel_bans")
      .update({ is_active: false, lifted_at: new Date().toISOString() } as any)
      .eq("user_id", userId);
    if (!error) toast.success("User unbanned");
    else toast.error("Failed to unban");
  };

  if (loading) {
    return <div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>;
  }

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">User Management</h1>
      <p className="mt-1 text-sm text-muted-foreground">{users.length} registered users</p>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-muted-foreground">
              <th className="pb-3 pr-4 font-medium">User</th>
              <th className="pb-3 pr-4 font-medium">Joined</th>
              <th className="pb-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-border/50 hover:bg-secondary/50">
                <td className="py-3 pr-4">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 overflow-hidden rounded-full bg-secondary">
                      {u.avatar_url ? (
                        <img src={u.avatar_url} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-primary text-xs font-bold text-primary-foreground">
                          {(u.display_name || "U")[0].toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{u.display_name || "Unknown"}</p>
                      <p className="text-xs text-muted-foreground">{u.user_id}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3 pr-4 text-muted-foreground">{new Date(u.created_at).toLocaleDateString()}</td>
                <td className="py-3">
                  <div className="flex gap-2">
                    <button
                      onClick={() => banUser(u.user_id)}
                      className="flex items-center gap-1 rounded-full bg-destructive/20 px-3 py-1 text-xs font-medium text-destructive hover:bg-destructive/30"
                    >
                      <Ban className="h-3 w-3" /> Ban
                    </button>
                    <button
                      onClick={() => unbanUser(u.user_id)}
                      className="flex items-center gap-1 rounded-full bg-green-500/20 px-3 py-1 text-xs font-medium text-green-400 hover:bg-green-500/30"
                    >
                      <CheckCircle className="h-3 w-3" /> Unban
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminUsers;
