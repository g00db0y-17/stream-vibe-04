import { CheckCircle, Home, ChevronRight } from "lucide-react";
import { themes, useTheme } from "@/contexts/ThemeContext";
import { toast } from "sonner";

const AdminThemes = () => {
  const { activeTheme, setTheme } = useTheme();

  const handleActivate = (id: string) => {
    setTheme(id);
    toast.success(`${themes.find((t) => t.id === id)?.name} থিম সক্রিয় করা হয়েছে!`);
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-heading text-2xl font-bold text-foreground">Themes</h1>
        <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
          <Home className="h-3.5 w-3.5" />
          <span>Admin Panel</span>
          <ChevronRight className="h-3 w-3" />
          <span>Design</span>
          <ChevronRight className="h-3 w-3" />
          <span className="text-primary">Themes</span>
        </div>
      </div>

      {/* Theme Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {themes.map((theme) => {
          const isActive = activeTheme === theme.id;
          const previewPrimary = theme.variables["--primary"];
          const previewBg = theme.variables["--background"];
          const previewCard = theme.variables["--card"];

          return (
            <div
              key={theme.id}
              className="rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/30"
            >
              {/* Preview strip */}
              <div
                className="mb-4 h-2 w-full rounded-full"
                style={{ background: `hsl(${previewPrimary})` }}
              />

              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-heading text-base font-bold text-foreground">{theme.name}</h3>
                    <span
                      className="rounded px-1.5 py-0.5 text-[10px] font-bold text-white"
                      style={{ background: `hsl(${previewPrimary})` }}
                    >
                      {theme.version}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">👤 Author: {theme.author}</p>
                </div>

                {/* Color swatches */}
                <div className="flex gap-1">
                  <div className="h-6 w-6 rounded-full border border-border" style={{ background: `hsl(${previewBg})` }} title="Background" />
                  <div className="h-6 w-6 rounded-full border border-border" style={{ background: `hsl(${previewCard})` }} title="Card" />
                  <div className="h-6 w-6 rounded-full border border-border" style={{ background: `hsl(${previewPrimary})` }} title="Primary" />
                </div>
              </div>

              <div className="mt-4">
                {isActive ? (
                  <button
                    disabled
                    className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white"
                  >
                    <CheckCircle className="h-4 w-4" />
                    Activated
                  </button>
                ) : (
                  <button
                    onClick={() => handleActivate(theme.id)}
                    className="rounded-lg px-4 py-2 text-sm font-semibold text-white transition-all hover:opacity-90"
                    style={{ background: `hsl(${previewPrimary})` }}
                  >
                    Activate
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AdminThemes;
