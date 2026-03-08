import { useState } from "react";
import { User, UserPen, Shield, ShieldCheck, Home, Users } from "lucide-react";
import { Link } from "react-router-dom";

const roles = [
  { key: "user", label: "Normal", icon: User, description: "Basic user with standard access" },
  { key: "editor", label: "Editor", icon: UserPen, description: "Can edit and manage content" },
  { key: "moderator", label: "Moderator", icon: Shield, description: "Can moderate users and content" },
  { key: "admin", label: "Admin", icon: ShieldCheck, description: "Full administrative access" },
];

const AdminRoles = () => {
  const [selected, setSelected] = useState("user");

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Manage user permissions</h1>
      <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
        <Home className="h-3.5 w-3.5" />
        <span>Home</span>
        <span>›</span>
        <Users className="h-3.5 w-3.5" />
        <span>Users</span>
        <span>›</span>
        <Link to="/admin/users/roles" className="text-primary hover:underline">Manage user permissions</Link>
      </div>

      <div className="mt-6 rounded-xl border border-border bg-card p-6">
        <h2 className="font-heading text-lg font-semibold text-foreground mb-6">User Permission</h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto">
          {roles.map((role) => {
            const isActive = selected === role.key;
            return (
              <button
                key={role.key}
                onClick={() => setSelected(role.key)}
                className={`flex flex-col items-center gap-3 rounded-xl border-2 px-6 py-8 transition-all ${
                  isActive
                    ? "border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                    : "border-border bg-secondary text-muted-foreground hover:border-muted-foreground/50 hover:bg-muted"
                }`}
              >
                <role.icon className={`h-10 w-10 ${isActive ? "text-primary-foreground" : "text-primary"}`} />
                <span className={`text-sm font-semibold ${isActive ? "text-primary-foreground" : "text-foreground"}`}>
                  {role.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Permission details */}
        <div className="mt-8 rounded-lg border border-border bg-secondary p-6">
          <h3 className="font-heading text-base font-semibold text-foreground mb-4">
            {roles.find(r => r.key === selected)?.label} Permissions
          </h3>
          <p className="text-sm text-muted-foreground">
            {roles.find(r => r.key === selected)?.description}
          </p>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {selected === "user" && (
              <>
                <PermItem label="View videos" enabled />
                <PermItem label="Like & comment" enabled />
                <PermItem label="Upload videos" enabled />
                <PermItem label="Manage own channel" enabled />
                <PermItem label="Moderate content" enabled={false} />
                <PermItem label="Admin dashboard" enabled={false} />
              </>
            )}
            {selected === "editor" && (
              <>
                <PermItem label="View videos" enabled />
                <PermItem label="Like & comment" enabled />
                <PermItem label="Upload videos" enabled />
                <PermItem label="Edit any video" enabled />
                <PermItem label="Manage categories" enabled />
                <PermItem label="Admin dashboard" enabled={false} />
              </>
            )}
            {selected === "moderator" && (
              <>
                <PermItem label="View videos" enabled />
                <PermItem label="Moderate comments" enabled />
                <PermItem label="Ban users" enabled />
                <PermItem label="Review reports" enabled />
                <PermItem label="Manage content" enabled />
                <PermItem label="Full admin access" enabled={false} />
              </>
            )}
            {selected === "admin" && (
              <>
                <PermItem label="Full platform access" enabled />
                <PermItem label="Manage users" enabled />
                <PermItem label="Manage settings" enabled />
                <PermItem label="Manage payments" enabled />
                <PermItem label="View analytics" enabled />
                <PermItem label="System configuration" enabled />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const PermItem = ({ label, enabled }: { label: string; enabled: boolean }) => (
  <div className="flex items-center gap-2 text-sm">
    <span className={`h-2 w-2 rounded-full ${enabled ? "bg-green-400" : "bg-destructive"}`} />
    <span className={enabled ? "text-foreground" : "text-muted-foreground line-through"}>{label}</span>
  </div>
);

export default AdminRoles;
