import { useState, useEffect } from "react";
import { Tag, Grid3x3, TrendingUp, Plus, Trash2, Loader2, Save, Search } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const DEFAULT_CATEGORIES = [
  "Music", "Gaming", "Education", "Technology", "Entertainment",
  "Sports", "News", "Comedy", "Science", "Travel", "Food", "Fashion",
  "Vlogs", "How-to", "Animation", "Documentary",
];

const AdminCategoryTags = () => {
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
  const [newCategory, setNewCategory] = useState("");
  const [tags, setTags] = useState<string[]>(["tutorial", "review", "unboxing", "tips", "challenge", "reaction", "live", "compilation"]);
  const [newTag, setNewTag] = useState("");
  const [saving, setSaving] = useState(false);

  const addCategory = () => {
    const val = newCategory.trim();
    if (!val || categories.includes(val)) return;
    setCategories([...categories, val]);
    setNewCategory("");
  };

  const removeCategory = (c: string) => setCategories(categories.filter(x => x !== c));

  const addTag = () => {
    const val = newTag.trim().toLowerCase();
    if (!val || tags.includes(val)) return;
    setTags([...tags, val]);
    setNewTag("");
  };

  const removeTag = (t: string) => setTags(tags.filter(x => x !== t));

  const handleSave = async () => {
    setSaving(true);
    // Save to platform_settings
    for (const [key, value] of [["platform_categories", JSON.stringify(categories)], ["platform_tags", JSON.stringify(tags)]]) {
      const { data: existing } = await supabase.from("platform_settings").select("id").eq("key", key).maybeSingle();
      if (existing) await supabase.from("platform_settings").update({ value }).eq("key", key);
      else await supabase.from("platform_settings").insert({ key, value });
    }
    setSaving(false);
    toast.success("Categories and tags saved!");
  };

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Categories & Tags</h1>
      <p className="mt-1 text-sm text-muted-foreground">Manage content categories and tags for better organization</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-4">
          <Grid3x3 className="h-5 w-5 text-primary" />
          <p className="mt-2 text-sm text-muted-foreground">Categories</p>
          <p className="text-2xl font-bold text-foreground">{categories.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <Tag className="h-5 w-5 text-primary" />
          <p className="mt-2 text-sm text-muted-foreground">Tags</p>
          <p className="text-2xl font-bold text-foreground">{tags.length}</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <TrendingUp className="h-5 w-5 text-primary" />
          <p className="mt-2 text-sm text-muted-foreground">Trending Category</p>
          <p className="text-2xl font-bold text-foreground">Technology</p>
        </div>
      </div>

      <Tabs defaultValue="categories" className="mt-6">
        <TabsList className="bg-secondary">
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="tags">Tags</TabsTrigger>
          <TabsTrigger value="trending">Trending</TabsTrigger>
        </TabsList>

        <TabsContent value="categories" className="mt-4">
          <div className="rounded-xl border border-border bg-card p-5 space-y-4">
            <div className="flex gap-2">
              <input value={newCategory} onChange={(e) => setNewCategory(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addCategory()}
                placeholder="Add new category..." maxLength={50}
                className="flex-1 rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
              <button onClick={addCategory} className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
                <Plus className="h-4 w-4" /> Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <span key={c} className="group flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-sm text-foreground">
                  {c}
                  <button onClick={() => removeCategory(c)} className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 className="h-3 w-3 text-destructive" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="tags" className="mt-4">
          <div className="rounded-xl border border-border bg-card p-5 space-y-4">
            <div className="flex gap-2">
              <input value={newTag} onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addTag()}
                placeholder="Add new tag..." maxLength={30}
                className="flex-1 rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
              <button onClick={addTag} className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
                <Plus className="h-4 w-4" /> Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {tags.map((t) => (
                <span key={t} className="group flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-sm text-primary">
                  #{t}
                  <button onClick={() => removeTag(t)} className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 className="h-3 w-3 text-destructive" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="trending" className="mt-4">
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="font-semibold text-foreground">Trending Categories (This Week)</h3>
            <div className="mt-4 space-y-3">
              {["Technology", "Gaming", "Music", "Education", "Entertainment"].map((c, i) => (
                <div key={c} className="flex items-center gap-3">
                  <span className="text-sm font-bold text-muted-foreground w-6">#{i + 1}</span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-foreground">{c}</span>
                      <span className="text-xs text-muted-foreground">{Math.floor(Math.random() * 500 + 100)} videos</span>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-muted/30">
                      <div className="h-2 rounded-full bg-primary" style={{ width: `${90 - i * 15}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <button onClick={handleSave} disabled={saving}
        className="mt-6 flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50">
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save Changes
      </button>
    </div>
  );
};

export default AdminCategoryTags;
