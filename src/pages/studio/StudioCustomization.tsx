import { useState, useEffect } from "react";
import { Paintbrush, Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const StudioCustomization = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState({ display_name: "", bio: "", avatar_url: "", banner_url: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("*").eq("user_id", user.id).maybeSingle().then(({ data }) => {
      if (data) {
        setProfile({
          display_name: data.display_name || "",
          bio: data.bio || "",
          avatar_url: data.avatar_url || "",
          banner_url: (data as any).banner_url || "",
        });
      }
    });
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from("profiles").update({
      display_name: profile.display_name,
      bio: profile.bio,
      avatar_url: profile.avatar_url,
      banner_url: profile.banner_url,
    } as any).eq("user_id", user.id);
    setSaving(false);
    if (error) toast.error("Failed to save");
    else toast.success("Channel customized!");
  };

  const uploadFile = async (file: File) => {
    if (!user) return "";
    const ext = file.name.split(".").pop();
    const path = `${user.id}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("thumbnails").upload(path, file);
    if (error) { toast.error("Upload failed"); return ""; }
    return supabase.storage.from("thumbnails").getPublicUrl(path).data.publicUrl;
  };

  return (
    <div className="max-w-2xl">
      <h1 className="font-heading text-2xl font-bold text-foreground">Customization</h1>
      <p className="mt-1 text-sm text-muted-foreground">Customize how your channel looks to viewers</p>

      <div className="mt-6 space-y-6">
        {/* Banner */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="font-heading text-base font-bold text-foreground">Banner Image</h3>
          <p className="text-xs text-muted-foreground">This image appears at the top of your channel page</p>
          <div className="mt-3 h-36 w-full overflow-hidden rounded-xl bg-secondary">
            {profile.banner_url && <img src={profile.banner_url} alt="Banner" className="h-full w-full object-cover" />}
          </div>
          <label className="mt-3 inline-block cursor-pointer rounded-full bg-secondary px-4 py-2 text-sm font-medium text-foreground hover:bg-muted">
            Upload Banner
            <input type="file" accept="image/*" onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) { const url = await uploadFile(f); if (url) setProfile({ ...profile, banner_url: url }); }
            }} className="hidden" />
          </label>
        </div>

        {/* Avatar */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="font-heading text-base font-bold text-foreground">Profile Picture</h3>
          <div className="mt-3 flex items-center gap-4">
            <div className="h-20 w-20 overflow-hidden rounded-full bg-secondary">
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-primary text-xl font-bold text-primary-foreground">
                  {(profile.display_name || "U")[0].toUpperCase()}
                </div>
              )}
            </div>
            <label className="cursor-pointer rounded-full bg-secondary px-4 py-2 text-sm font-medium text-foreground hover:bg-muted">
              Change
              <input type="file" accept="image/*" onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) { const url = await uploadFile(f); if (url) setProfile({ ...profile, avatar_url: url }); }
              }} className="hidden" />
            </label>
          </div>
        </div>

        {/* Name & Bio */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="font-heading text-base font-bold text-foreground">Basic Info</h3>
          <div className="mt-3 space-y-3">
            <div>
              <label className="text-sm font-medium text-foreground">Channel Name</label>
              <input
                value={profile.display_name}
                onChange={(e) => setProfile({ ...profile, display_name: e.target.value })}
                className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Description</label>
              <textarea
                value={profile.bio}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                rows={4}
                className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Publish Changes"}
        </button>
      </div>
    </div>
  );
};

export default StudioCustomization;
