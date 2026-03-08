import { useState } from "react";
import { Code, Save, RotateCcw } from "lucide-react";
import { toast } from "sonner";

const DEFAULT_CSS = `/* Custom CSS - Add your custom styles here */

/* Example: Change header background */
/* header { background: linear-gradient(135deg, #1a1a2e, #16213e); } */

/* Example: Custom button style */
/* .custom-btn { border-radius: 999px; } */
`;

const AdminDesignCustom = () => {
  const [css, setCss] = useState(DEFAULT_CSS);
  const [js, setJs] = useState("// Custom JavaScript\n// Add custom scripts here\n");
  const [tab, setTab] = useState<"css" | "js">("css");

  const handleSave = () => toast.success("Custom design saved!");
  const handleReset = () => {
    setCss(DEFAULT_CSS);
    setJs("// Custom JavaScript\n");
    toast.success("Reset to default");
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground flex items-center gap-2"><Code className="h-6 w-6 text-primary" /> Custom Design</h1>
          <p className="mt-1 text-sm text-muted-foreground">Write custom CSS and advanced design customizations</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleReset} className="flex items-center gap-2 rounded-full bg-secondary px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted"><RotateCcw className="h-4 w-4" /> Reset</button>
          <button onClick={handleSave} className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"><Save className="h-4 w-4" /> Save</button>
        </div>
      </div>

      <div className="mt-5">
        <div className="flex border-b border-border">
          <button onClick={() => setTab("css")} className={`px-5 py-2.5 text-sm font-semibold transition-colors ${tab === "css" ? "text-primary border-b-2 border-primary" : "text-muted-foreground"}`}>Custom CSS</button>
          <button onClick={() => setTab("js")} className={`px-5 py-2.5 text-sm font-semibold transition-colors ${tab === "js" ? "text-primary border-b-2 border-primary" : "text-muted-foreground"}`}>Custom JavaScript</button>
        </div>

        <textarea
          value={tab === "css" ? css : js}
          onChange={e => tab === "css" ? setCss(e.target.value) : setJs(e.target.value)}
          spellCheck={false}
          className="mt-3 w-full rounded-xl border border-border bg-secondary p-4 font-mono text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-y"
          rows={20}
        />

        <div className="mt-3 rounded-lg bg-amber-500/10 p-3">
          <p className="text-xs text-amber-400 font-medium">⚠️ Warning: Custom code changes may affect site appearance. Test thoroughly before saving.</p>
        </div>
      </div>
    </div>
  );
};

export default AdminDesignCustom;
