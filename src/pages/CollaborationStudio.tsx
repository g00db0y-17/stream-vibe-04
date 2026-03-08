import { useState } from "react";
import { Users, Plus, ArrowLeft, FolderOpen, UserPlus, Settings, BarChart3 } from "lucide-react";
import { Link } from "react-router-dom";
import Layout from "@/components/Layout";

const CollaborationStudio = () => {
  const [projects] = useState<any[]>([]);

  return (
    <Layout>
      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Link to="/" className="rounded-full p-2 hover:bg-secondary">
              <ArrowLeft className="h-5 w-5 text-muted-foreground" />
            </Link>
            <div>
              <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground">
                <Users className="h-7 w-7 text-primary" /> Collaboration Studio
              </h1>
              <p className="text-sm text-muted-foreground">
                Work together with other creators on video projects
              </p>
            </div>
          </div>
          <button className="flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
            <Plus className="h-4 w-4" /> New Project
          </button>
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <button className="flex flex-col items-center gap-2 rounded-xl border border-border bg-card p-5 hover:border-primary/30 transition-colors">
            <FolderOpen className="h-6 w-6 text-primary" />
            <span className="text-xs font-medium text-foreground">My Projects</span>
          </button>
          <button className="flex flex-col items-center gap-2 rounded-xl border border-border bg-card p-5 hover:border-primary/30 transition-colors">
            <UserPlus className="h-6 w-6 text-violet-500" />
            <span className="text-xs font-medium text-foreground">Invitations</span>
          </button>
          <button className="flex flex-col items-center gap-2 rounded-xl border border-border bg-card p-5 hover:border-primary/30 transition-colors">
            <BarChart3 className="h-6 w-6 text-amber-500" />
            <span className="text-xs font-medium text-foreground">Shared Analytics</span>
          </button>
          <button className="flex flex-col items-center gap-2 rounded-xl border border-border bg-card p-5 hover:border-primary/30 transition-colors">
            <Settings className="h-6 w-6 text-muted-foreground" />
            <span className="text-xs font-medium text-foreground">Settings</span>
          </button>
        </div>

        {/* Projects list */}
        {projects.length === 0 ? (
          <div className="mt-12 rounded-xl border border-dashed border-border p-16 text-center">
            <Users className="mx-auto h-16 w-16 text-muted-foreground/30" />
            <h3 className="mt-4 text-lg font-bold text-foreground">No Collaboration Projects Yet</h3>
            <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">
              Create a new project and invite other creators to collaborate on video content together.
              Share workspaces, analytics, and manage permissions.
            </p>
            <button className="mt-6 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
              Create First Project
            </button>
          </div>
        ) : null}
      </div>
    </Layout>
  );
};

export default CollaborationStudio;
