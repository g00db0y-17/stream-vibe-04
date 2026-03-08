import { useState, useEffect } from "react";
import { Key, Plus, Trash2, Copy } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const generateCode = () => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 12; i++) { code += chars[Math.floor(Math.random() * chars.length)]; if ((i + 1) % 4 === 0 && i < 11) code += "-"; }
  return code;
};

const AdminInvitationKeys = () => {
  const [keys, setKeys] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [maxUses, setMaxUses] = useState(1);
  const [count, setCount] = useState(1);

  const fetchKeys = async () => {
    const { data } = await supabase.from("invitation_keys").select("*").order("created_at", { ascending: false });
    setKeys(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchKeys(); }, []);

  const handleGenerate = async () => {
    const newKeys = Array.from({ length: count }, () => ({ code: generateCode(), max_uses: maxUses }));
    const { error } = await supabase.from("invitation_keys").insert(newKeys);
    if (error) return toast.error("Failed to generate keys");
    toast.success(`${count} key(s) generated`);
    fetchKeys();
  };

  const handleDelete = async (id: string) => {
    await supabase.from("invitation_keys").delete().eq("id", id);
    toast.success("Deleted");
    fetchKeys();
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success("Copied!");
  };

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Manage Invitation Keys</h1>
      <p className="mt-1 text-sm text-muted-foreground">Generate and manage invitation keys for new users</p>

      <div className="mt-6 rounded-xl border border-border bg-card p-5">
        <h2 className="text-sm font-semibold text-foreground mb-3">Generate New Keys</h2>
        <div className="flex flex-wrap gap-3 items-end">
          <div>
            <label className="text-xs text-muted-foreground block mb-1">Count</label>
            <input type="number" min={1} max={50} value={count} onChange={e => setCount(Number(e.target.value))} className="w-24 rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground block mb-1">Max Uses</label>
            <input type="number" min={1} max={1000} value={maxUses} onChange={e => setMaxUses(Number(e.target.value))} className="w-24 rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground" />
          </div>
          <button onClick={handleGenerate} className="flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
            <Plus className="h-4 w-4" /> Generate
          </button>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        {loading ? <div className="flex justify-center py-8"><div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div> :
        keys.length === 0 ? <p className="text-center text-sm text-muted-foreground py-8">No invitation keys</p> :
        keys.map(k => (
          <div key={k.id} className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
            <Key className={`h-4 w-4 shrink-0 ${k.is_active ? "text-primary" : "text-muted-foreground"}`} />
            <code className="font-mono text-sm text-foreground flex-1">{k.code}</code>
            <span className="text-xs text-muted-foreground">{k.used_count}/{k.max_uses} used</span>
            <button onClick={() => copyCode(k.code)} className="p-1.5 rounded-lg hover:bg-secondary"><Copy className="h-4 w-4 text-muted-foreground" /></button>
            <button onClick={() => handleDelete(k.id)} className="p-1.5 rounded-lg hover:bg-secondary text-destructive"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminInvitationKeys;