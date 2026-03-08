import { useState } from "react";
import { Globe, Save } from "lucide-react";
import { toast } from "sonner";

interface Language {
  id: string;
  code: string;
  name: string;
  nativeName: string;
  active: boolean;
  isDefault: boolean;
}

const AdminLanguages = () => {
  const [languages, setLanguages] = useState<Language[]>([
    { id: "1", code: "en", name: "English", nativeName: "English", active: true, isDefault: true },
    { id: "2", code: "bn", name: "Bengali", nativeName: "বাংলা", active: true, isDefault: false },
    { id: "3", code: "hi", name: "Hindi", nativeName: "हिन्दी", active: false, isDefault: false },
    { id: "4", code: "ar", name: "Arabic", nativeName: "العربية", active: false, isDefault: false },
    { id: "5", code: "es", name: "Spanish", nativeName: "Español", active: false, isDefault: false },
    { id: "6", code: "fr", name: "French", nativeName: "Français", active: false, isDefault: false },
  ]);

  const toggleActive = (id: string) => setLanguages(languages.map((l) => (l.id === id ? { ...l, active: !l.active } : l)));
  const setDefault = (id: string) => {
    setLanguages(languages.map((l) => ({ ...l, isDefault: l.id === id })));
    toast.success("Default language updated");
  };

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Languages</h1>
      <p className="mt-1 text-sm text-muted-foreground">Manage platform languages and translations</p>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-border bg-card p-4"><p className="text-2xl font-bold text-primary">{languages.filter((l) => l.active).length}</p><p className="text-xs text-muted-foreground">Active</p></div>
        <div className="rounded-xl border border-border bg-card p-4"><p className="text-2xl font-bold text-foreground">{languages.length}</p><p className="text-xs text-muted-foreground">Total</p></div>
      </div>

      <div className="mt-6 space-y-3">
        {languages.map((lang) => (
          <div key={lang.id} className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-3">
              <Globe className="h-5 w-5 text-primary" />
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium text-foreground">{lang.name}</p>
                  <span className="text-sm text-muted-foreground">({lang.nativeName})</span>
                  <span className="rounded bg-secondary px-2 py-0.5 text-[10px] font-mono text-muted-foreground">{lang.code}</span>
                  {lang.isDefault && <span className="rounded bg-primary/20 px-2 py-0.5 text-[10px] font-bold text-primary">DEFAULT</span>}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {!lang.isDefault && (
                <button onClick={() => setDefault(lang.id)} className="rounded-full bg-secondary px-3 py-1 text-xs text-muted-foreground hover:text-foreground">Set Default</button>
              )}
              <button onClick={() => toggleActive(lang.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium ${lang.active ? "bg-green-500/20 text-green-500" : "bg-secondary text-muted-foreground"}`}>
                {lang.active ? "Active" : "Inactive"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminLanguages;
