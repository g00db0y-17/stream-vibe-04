import { useState } from "react";
import { Smartphone, Monitor, Tablet, MapPin, Clock, LogOut, ShieldAlert, RefreshCw } from "lucide-react";
import { toast } from "sonner";

interface DeviceSession {
  id: string;
  device: string;
  type: "desktop" | "mobile" | "tablet";
  browser: string;
  location: string;
  ip: string;
  lastActive: string;
  isCurrent: boolean;
}

// Mock sessions for UI demonstration
const MOCK_SESSIONS: DeviceSession[] = [
  {
    id: "1",
    device: "Windows 11",
    type: "desktop",
    browser: "Chrome 120",
    location: "Dhaka, Bangladesh",
    ip: "103.xx.xx.45",
    lastActive: "Active now",
    isCurrent: true,
  },
  {
    id: "2",
    device: "iPhone 15",
    type: "mobile",
    browser: "Safari 17",
    location: "Dhaka, Bangladesh",
    ip: "103.xx.xx.89",
    lastActive: "2 hours ago",
    isCurrent: false,
  },
  {
    id: "3",
    device: "Samsung Galaxy S24",
    type: "mobile",
    browser: "Chrome Mobile",
    location: "Chittagong, Bangladesh",
    ip: "37.xx.xx.12",
    lastActive: "1 day ago",
    isCurrent: false,
  },
];

const DeviceIcon = ({ type }: { type: string }) => {
  if (type === "mobile") return <Smartphone className="h-5 w-5" />;
  if (type === "tablet") return <Tablet className="h-5 w-5" />;
  return <Monitor className="h-5 w-5" />;
};

const AdminDeviceManagement = () => {
  const [sessions, setSessions] = useState<DeviceSession[]>(MOCK_SESSIONS);

  const handleLogout = (sessionId: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    toast.success("Device session terminated");
  };

  const handleLogoutAll = () => {
    setSessions((prev) => prev.filter((s) => s.isCurrent));
    toast.success("All other sessions terminated");
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 font-heading text-2xl font-bold text-foreground">
            <Smartphone className="h-7 w-7 text-primary" />
            Device Login Management
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            View and manage active login sessions across devices
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => toast.info("Sessions refreshed")}
            className="flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
          >
            <RefreshCw className="h-4 w-4" /> Refresh
          </button>
          <button
            onClick={handleLogoutAll}
            className="flex items-center gap-2 rounded-full bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground hover:opacity-90"
          >
            <LogOut className="h-4 w-4" /> Log Out All Others
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Active Sessions</p>
          <p className="mt-1 text-2xl font-bold text-primary">{sessions.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Devices</p>
          <p className="mt-1 text-2xl font-bold text-foreground">
            {new Set(sessions.map((s) => s.type)).size} types
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-xs text-muted-foreground">Locations</p>
          <p className="mt-1 text-2xl font-bold text-foreground">
            {new Set(sessions.map((s) => s.location)).size}
          </p>
        </div>
      </div>

      {/* Sessions list */}
      <div className="mt-6 space-y-3">
        {sessions.map((session) => (
          <div
            key={session.id}
            className={`rounded-xl border bg-card p-4 ${session.isCurrent ? "border-primary/50" : "border-border"}`}
          >
            <div className="flex items-start gap-4">
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${session.isCurrent ? "bg-primary/15 text-primary" : "bg-secondary text-muted-foreground"}`}>
                <DeviceIcon type={session.type} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-foreground">{session.device}</h3>
                  {session.isCurrent && (
                    <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary">
                      Current
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">{session.browser}</p>
                <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> {session.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {session.lastActive}
                  </span>
                  <span className="font-mono">{session.ip}</span>
                </div>
              </div>
              {!session.isCurrent && (
                <button
                  onClick={() => handleLogout(session.id)}
                  className="flex items-center gap-1.5 rounded-full bg-destructive/10 px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/20"
                >
                  <LogOut className="h-3.5 w-3.5" /> End Session
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Security tip */}
      <div className="mt-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-5 w-5 text-amber-500" />
          <h3 className="text-sm font-bold text-foreground">Security Tip</h3>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          If you notice any unfamiliar devices or locations, immediately end those sessions and change your password. Enable Two-Factor Authentication for additional security.
        </p>
      </div>
    </div>
  );
};

export default AdminDeviceManagement;
