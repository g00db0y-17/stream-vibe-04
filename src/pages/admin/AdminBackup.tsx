import { useState } from "react";
import { Database, Download, Upload, Clock, CheckCircle, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

const BACKUPS = [
  { id: "1", name: "Full Backup", date: "2026-03-07 02:00", size: "45.2 MB", status: "success" },
  { id: "2", name: "Full Backup", date: "2026-03-06 02:00", size: "44.8 MB", status: "success" },
  { id: "3", name: "Manual Backup", date: "2026-03-04 15:30", size: "44.1 MB", status: "success" },
  { id: "4", name: "Full Backup", date: "2026-03-03 02:00", size: "43.9 MB", status: "failed" },
];

const AdminBackup = () => {
  const [autoBackup, setAutoBackup] = useState(true);
  const [frequency, setFrequency] = useState("daily");

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2"><Database className="h-6 w-6 text-primary" /> Backup & Restore</h1>
      <p className="mt-1 text-sm text-muted-foreground">Database backup and restore options</p>

      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-4"><p className="text-xs text-muted-foreground">Total Backups</p><p className="text-2xl font-bold text-foreground mt-1">{BACKUPS.length}</p></div>
        <div className="rounded-xl border border-border bg-card p-4"><p className="text-xs text-muted-foreground">Last Backup</p><p className="text-lg font-bold text-foreground mt-1">Mar 7, 02:00</p></div>
        <div className="rounded-xl border border-border bg-card p-4"><p className="text-xs text-muted-foreground">Database Size</p><p className="text-2xl font-bold text-primary mt-1">45.2 MB</p></div>
      </div>

      <div className="mt-5 flex gap-3">
        <button onClick={() => toast.success("Backup started! This may take a few minutes.")} className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"><Download className="h-4 w-4" /> Create Backup Now</button>
        <button onClick={() => toast.info("Select a backup file to restore")} className="flex items-center gap-2 rounded-lg bg-secondary px-5 py-2.5 text-sm font-medium text-foreground hover:bg-muted"><Upload className="h-4 w-4" /> Restore from File</button>
      </div>

      <div className="mt-6 rounded-xl border border-border bg-card p-5">
        <h3 className="font-heading text-base font-bold text-foreground mb-3">Auto Backup Settings</h3>
        <div className="flex items-center justify-between py-2 border-b border-border">
          <div><p className="text-sm font-semibold text-foreground">Automatic Backups</p><p className="text-xs text-muted-foreground">Schedule automatic database backups</p></div>
          <button onClick={() => setAutoBackup(!autoBackup)} className={`relative h-7 w-12 rounded-full transition-colors ${autoBackup ? "bg-emerald-500" : "bg-muted"}`}>
            <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-foreground transition-transform ${autoBackup ? "left-[22px]" : "left-0.5"}`} />
          </button>
        </div>
        {autoBackup && (
          <div className="mt-3">
            <label className="text-sm font-medium text-foreground">Frequency</label>
            <select value={frequency} onChange={e => setFrequency(e.target.value)} className="mt-1.5 w-full rounded-lg border border-border bg-secondary px-3 py-2.5 text-sm text-foreground">
              <option value="hourly">Every Hour</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
            </select>
          </div>
        )}
      </div>

      <div className="mt-5 overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-border bg-secondary/50">
            <th className="px-4 py-3 text-left font-semibold text-foreground">Backup</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Date</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Size</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Status</th>
            <th className="px-4 py-3 text-left font-semibold text-foreground">Actions</th>
          </tr></thead>
          <tbody>
            {BACKUPS.map(b => (
              <tr key={b.id} className="border-b border-border last:border-0 hover:bg-secondary/30">
                <td className="px-4 py-3 font-medium text-foreground">{b.name}</td>
                <td className="px-4 py-3 text-muted-foreground flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />{b.date}</td>
                <td className="px-4 py-3 text-muted-foreground">{b.size}</td>
                <td className="px-4 py-3"><span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${b.status === "success" ? "bg-emerald-500/20 text-emerald-400" : "bg-destructive/20 text-destructive"}`}>
                  {b.status === "success" ? <CheckCircle className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}{b.status}
                </span></td>
                <td className="px-4 py-3"><div className="flex gap-1.5">
                  <button onClick={() => toast.success("Downloading...")} className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"><Download className="h-4 w-4" /></button>
                  <button onClick={() => toast.info("Restoring backup...")} className="rounded-lg p-1.5 text-muted-foreground hover:bg-primary/20 hover:text-primary"><Upload className="h-4 w-4" /></button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminBackup;
