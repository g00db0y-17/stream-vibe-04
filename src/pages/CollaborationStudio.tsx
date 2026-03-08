import { useState, useEffect } from "react";
import { Users, Plus, ArrowLeft, FolderOpen, UserPlus, Settings, BarChart3, Trash2, Edit, X } from "lucide-react";
import { Link } from "react-router-dom";
import Layout from "@/components/Layout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface CollabProject {
  id: string;
  name: string;
  description: string;
  members: string[];
  created_at: string;
  owner_id: string;
}

const CollaborationStudio = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState<CollabProject[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [editProject, setEditProject] = useState<CollabProject | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [memberEmail, setMemberEmail] = useState("");
  const [members, setMembers] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<"projects" | "invitations" | "analytics" | "settings">("projects");

  // Local storage based for now (no collab table yet)
  useEffect(() => {
    if (!user) return;
    const stored = localStorage.getItem(`collab_projects_${user.id}`);
    if (stored) {
      try { setProjects(JSON.parse(stored)); } catch { setProjects([]); }
    }
  }, [user]);

  const saveProjects = (updated: CollabProject[]) => {
    setProjects(updated);
    if (user) localStorage.setItem(`collab_projects_${user.id}`, JSON.stringify(updated));
  };

  const resetForm = () => {
    setName("");
    setDescription("");
    setMembers([]);
    setMemberEmail("");
    setEditProject(null);
  };

  const openCreate = () => {
    if (!user) { toast.error("Please login first!"); return; }
    resetForm();
    setShowCreate(true);
  };

  const openEdit = (p: CollabProject) => {
    setEditProject(p);
    setName(p.name);
    setDescription(p.description);
    setMembers(p.members);
    setShowCreate(true);
  };

  const addMember = () => {
    if (!memberEmail.trim()) return;
    if (members.includes(memberEmail.trim())) { toast.error("Already added"); return; }
    setMembers((prev) => [...prev, memberEmail.trim()]);
    setMemberEmail("");
  };

  const removeMember = (email: string) => setMembers((prev) => prev.filter((m) => m !== email));

  const handleSave = () => {
    if (!user) { toast.error("Please login first!"); return; }
    if (!name.trim()) { toast.error("Project name required"); return; }

    if (editProject) {
      const updated = projects.map((p) =>
        p.id === editProject.id ? { ...p, name, description, members } : p
      );
      saveProjects(updated);
      toast.success("Project updated!");
    } else {
      const newProject: CollabProject = {
        id: crypto.randomUUID(),
        name: name.trim(),
        description: description.trim(),
        members,
        created_at: new Date().toISOString(),
        owner_id: user.id,
      };
      saveProjects([newProject, ...projects]);
      toast.success("Project created! 🎉");
    }
    setShowCreate(false);
    resetForm();
  };

  const handleDelete = (id: string) => {
    if (!confirm("Delete this project?")) return;
    saveProjects(projects.filter((p) => p.id !== id));
    toast.success("Project deleted");
  };

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const days = Math.floor(diff / 86400000);
    if (days === 0) return "Today";
    if (days === 1) return "Yesterday";
    return `${days} days ago`;
  };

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
              <p className="text-sm text-muted-foreground">Work together with other creators</p>
            </div>
          </div>
          <Button onClick={openCreate} className="gap-2">
            <Plus className="h-4 w-4" /> New Project
          </Button>
        </div>

        {/* Stats - Clickable Cards */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <button onClick={() => setActiveTab("projects")} className="rounded-xl border border-border bg-card p-4 text-center hover:bg-secondary/50 transition-colors cursor-pointer">
            <FolderOpen className="mx-auto h-6 w-6 text-primary" />
            <p className="mt-1 text-xl font-bold text-foreground">{projects.length}</p>
            <p className="text-xs text-muted-foreground">My Projects</p>
          </button>
          <button onClick={() => setActiveTab("invitations")} className="rounded-xl border border-border bg-card p-4 text-center hover:bg-secondary/50 transition-colors cursor-pointer">
            <UserPlus className="mx-auto h-6 w-6 text-violet-500" />
            <p className="mt-1 text-xl font-bold text-foreground">
              {projects.reduce((a, p) => a + p.members.length, 0)}
            </p>
            <p className="text-xs text-muted-foreground">Invitations</p>
          </button>
          <button onClick={() => setActiveTab("analytics")} className="rounded-xl border border-border bg-card p-4 text-center hover:bg-secondary/50 transition-colors cursor-pointer">
            <BarChart3 className="mx-auto h-6 w-6 text-amber-500" />
            <p className="mt-1 text-xl font-bold text-foreground">0</p>
            <p className="text-xs text-muted-foreground">Shared Analytics</p>
          </button>
          <button onClick={() => setActiveTab("settings")} className="rounded-xl border border-border bg-card p-4 text-center hover:bg-secondary/50 transition-colors cursor-pointer">
            <Settings className="mx-auto h-6 w-6 text-muted-foreground" />
            <p className="mt-1 text-xl font-bold text-foreground">{projects.filter((p) => p.members.length > 0).length}</p>
            <p className="text-xs text-muted-foreground">Settings</p>
          </button>
        </div>

        {/* Tabs */}
        <div className="mt-6 flex gap-2 border-b border-border overflow-x-auto">
          {(["projects", "invitations", "analytics", "settings"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === tab ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
            >
              {tab === "projects" ? "My Projects" : tab === "invitations" ? "Invitations" : tab === "analytics" ? "Shared Analytics" : "Settings"}
            </button>
          ))}
        </div>

        {/* Projects */}
        {activeTab === "projects" && (
          <div className="mt-6">
            {!user ? (
              <div className="rounded-xl border border-dashed border-border p-16 text-center">
                <Users className="mx-auto h-16 w-16 text-muted-foreground/30" />
                <h3 className="mt-4 text-lg font-bold text-foreground">Login Required</h3>
                <p className="mt-2 text-sm text-muted-foreground">Please login to create collaboration projects</p>
                <Link to="/login">
                  <Button className="mt-4">Sign In</Button>
                </Link>
              </div>
            ) : projects.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-16 text-center">
                <Users className="mx-auto h-16 w-16 text-muted-foreground/30" />
                <h3 className="mt-4 text-lg font-bold text-foreground">No Projects Yet</h3>
                <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">
                  Create a project and invite creators to collaborate on video content together.
                </p>
                <Button onClick={openCreate} className="mt-6">Create First Project</Button>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {projects.map((p) => (
                  <div key={p.id} className="rounded-xl border border-border bg-card p-5 hover:shadow-md transition-all">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-bold text-foreground">{p.name}</h3>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{p.description || "No description"}</p>
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => openEdit(p)} className="p-2 rounded-full hover:bg-secondary">
                          <Edit className="h-4 w-4 text-muted-foreground" />
                        </button>
                        <button onClick={() => handleDelete(p.id)} className="p-2 rounded-full hover:bg-destructive/10">
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </button>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">{p.members.length} members</span>
                      </div>
                      <span className="text-xs text-muted-foreground">{timeAgo(p.created_at)}</span>
                    </div>
                    {p.members.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {p.members.map((m) => (
                          <span key={m} className="text-xs bg-secondary px-2 py-0.5 rounded-full text-foreground">{m}</span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Invitations tab */}
        {activeTab === "invitations" && (
          <div className="mt-6 rounded-xl border border-dashed border-border p-12 text-center">
            <UserPlus className="mx-auto h-12 w-12 text-muted-foreground/30" />
            <p className="mt-3 text-sm text-muted-foreground">No pending invitations</p>
          </div>
        )}

        {activeTab === "analytics" && (
          <div className="mt-6 rounded-xl border border-dashed border-border p-12 text-center">
            <BarChart3 className="mx-auto h-12 w-12 text-muted-foreground/30" />
            <h3 className="mt-4 text-lg font-bold text-foreground">Shared Analytics</h3>
            <p className="mt-2 text-sm text-muted-foreground">Analytics for your collaboration projects will appear here once you have active projects with shared content.</p>
          </div>
        )}

        {activeTab === "settings" && (
          <div className="mt-6 rounded-xl border border-dashed border-border p-12 text-center">
            <Settings className="mx-auto h-12 w-12 text-muted-foreground/30" />
            <h3 className="mt-4 text-lg font-bold text-foreground">Collaboration Settings</h3>
            <p className="mt-2 text-sm text-muted-foreground">Manage your collaboration preferences, notification settings, and default permissions.</p>
          </div>
        )}

        {/* Create/Edit Modal */}
        <Dialog open={showCreate} onOpenChange={setShowCreate}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{editProject ? "Edit Project" : "Create Collaboration Project"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground">Project Name</label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Music Video Collab" className="mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Description</label>
                <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What's this project about?" className="mt-1" rows={3} />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Add Members (by email)</label>
                <div className="mt-1 flex gap-2">
                  <Input
                    value={memberEmail}
                    onChange={(e) => setMemberEmail(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addMember())}
                    placeholder="collaborator@email.com"
                    className="flex-1"
                  />
                  <Button variant="outline" onClick={addMember} type="button">Add</Button>
                </div>
                {members.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {members.map((m) => (
                      <span key={m} className="flex items-center gap-1 text-xs bg-secondary px-2 py-1 rounded-full text-foreground">
                        {m}
                        <button onClick={() => removeMember(m)}>
                          <X className="h-3 w-3 text-muted-foreground hover:text-destructive" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <Button onClick={handleSave} className="w-full">
                {editProject ? "Update Project" : "Create Project"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
};

export default CollaborationStudio;
