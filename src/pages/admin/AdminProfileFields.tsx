import { useState } from "react";
import { Plus, Trash2, Save, GripVertical, ToggleLeft } from "lucide-react";
import { toast } from "sonner";

interface ProfileField {
  id: string;
  name: string;
  type: "text" | "textarea" | "url" | "select" | "number";
  placeholder: string;
  required: boolean;
  active: boolean;
  options?: string;
}

const AdminProfileFields = () => {
  const [fields, setFields] = useState<ProfileField[]>([
    { id: "1", name: "Location", type: "text", placeholder: "Enter your city", required: false, active: true },
    { id: "2", name: "Website", type: "url", placeholder: "https://yoursite.com", required: false, active: true },
    { id: "3", name: "Twitter/X", type: "url", placeholder: "https://x.com/username", required: false, active: true },
    { id: "4", name: "Instagram", type: "url", placeholder: "https://instagram.com/username", required: false, active: false },
    { id: "5", name: "About Me", type: "textarea", placeholder: "Tell us about yourself", required: false, active: true },
  ]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", type: "text" as ProfileField["type"], placeholder: "", required: false, options: "" });

  const addField = () => {
    if (!form.name) { toast.error("Field name দিন"); return; }
    setFields([...fields, { ...form, id: Date.now().toString(), active: true }]);
    setForm({ name: "", type: "text", placeholder: "", required: false, options: "" });
    setShowForm(false);
    toast.success("Field added!");
  };

  const toggleActive = (id: string) => setFields(fields.map((f) => (f.id === id ? { ...f, active: !f.active } : f)));
  const toggleRequired = (id: string) => setFields(fields.map((f) => (f.id === id ? { ...f, required: !f.required } : f)));
  const deleteField = (id: string) => { setFields(fields.filter((f) => f.id !== id)); toast.success("Field deleted"); };

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Manage Custom Profile Fields</h1>
          <p className="mt-1 text-sm text-muted-foreground">Add custom fields to user profiles</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
          <Plus className="h-4 w-4" /> Add Field
        </button>
      </div>

      {showForm && (
        <div className="mt-4 rounded-xl border border-primary/30 bg-card p-5">
          <h3 className="font-semibold text-foreground mb-3">New Profile Field</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium text-foreground">Field Name</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none" placeholder="e.g. Location" />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Type</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as any })} className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none">
                <option value="text">Text</option>
                <option value="textarea">Textarea</option>
                <option value="url">URL</option>
                <option value="number">Number</option>
                <option value="select">Select (Dropdown)</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Placeholder</label>
              <input value={form.placeholder} onChange={(e) => setForm({ ...form, placeholder: e.target.value })} className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none" />
            </div>
            {form.type === "select" && (
              <div>
                <label className="text-sm font-medium text-foreground">Options (comma-separated)</label>
                <input value={form.options} onChange={(e) => setForm({ ...form, options: e.target.value })} className="mt-1 w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:outline-none" placeholder="Option1, Option2, Option3" />
              </div>
            )}
          </div>
          <div className="mt-4 flex gap-2">
            <button onClick={addField} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">Save</button>
            <button onClick={() => setShowForm(false)} className="rounded-lg bg-secondary px-4 py-2 text-sm text-muted-foreground">Cancel</button>
          </div>
        </div>
      )}

      <div className="mt-6 space-y-3">
        {fields.map((f) => (
          <div key={f.id} className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-3">
              <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium text-foreground">{f.name}</p>
                  <span className="rounded bg-secondary px-2 py-0.5 text-[10px] font-medium text-muted-foreground uppercase">{f.type}</span>
                  {f.required && <span className="rounded bg-destructive/20 px-2 py-0.5 text-[10px] font-medium text-destructive">Required</span>}
                </div>
                <p className="text-xs text-muted-foreground">{f.placeholder || "No placeholder"}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => toggleRequired(f.id)} className={`rounded-full px-3 py-1 text-xs font-medium ${f.required ? "bg-destructive/20 text-destructive" : "bg-secondary text-muted-foreground"}`}>
                {f.required ? "Required" : "Optional"}
              </button>
              <button onClick={() => toggleActive(f.id)} className={`rounded-full px-3 py-1 text-xs font-medium ${f.active ? "bg-green-500/20 text-green-500" : "bg-secondary text-muted-foreground"}`}>
                {f.active ? "Active" : "Inactive"}
              </button>
              <button onClick={() => deleteField(f.id)} className="rounded-full bg-destructive/20 p-2 text-destructive hover:bg-destructive/30">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminProfileFields;
