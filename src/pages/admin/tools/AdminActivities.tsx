import { useState, useEffect } from "react";
import { Activity, Search, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const AdminActivities = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchLogs = async () => {
    setLoading(true);
    const { data } = await supabase.from("activity_logs").select("*").order("created_at", { ascending: false }).limit(200);
    setLogs(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchLogs(); }, []);

  const filtered = logs.filter(l => 
    l.action?.toLowerCase().includes(search.toLowerCase()) || 
    l.details?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Manage Activities</h1>
          <p className="mt-1 text-sm text-muted-foreground">Monitor user activities across the platform</p>
        </div>
        <button onClick={fetchLogs} className="flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm text-foreground hover:bg-muted">
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      <div className="mt-4 relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search activities..." className="w-full rounded-lg border border-border bg-secondary pl-10 pr-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
      </div>

      <div className="mt-4 space-y-2">
        {loading ? <div className="flex justify-center py-8"><div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div> :
        filtered.length === 0 ? <p className="text-center text-sm text-muted-foreground py-8">No activity logs found</p> :
        filtered.map(l => (
          <div key={l.id} className="flex items-start gap-3 rounded-lg border border-border bg-card p-3">
            <Activity className="h-4 w-4 mt-0.5 text-primary shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground">{l.action}</p>
              {l.details && <p className="text-xs text-muted-foreground mt-0.5">{l.details}</p>}
              <p className="text-xs text-muted-foreground mt-1">{new Date(l.created_at).toLocaleString()} {l.ip_address && `· ${l.ip_address}`}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminActivities;