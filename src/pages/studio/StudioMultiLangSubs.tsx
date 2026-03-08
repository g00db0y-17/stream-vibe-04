import { Languages, Upload, Download, Edit, Globe, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

const mockSubs = [
  { id: 1, video: "How to Code in Python", langs: ["English", "Spanish", "French"], status: "published" },
  { id: 2, video: "React Hooks Tutorial", langs: ["English", "Hindi"], status: "draft" },
  { id: 3, video: "Travel Vlog #5", langs: ["English"], status: "generating" },
];

const allLangs = ["English", "Spanish", "French", "Hindi", "Arabic", "Portuguese", "German", "Japanese", "Korean", "Chinese"];

const StudioMultiLangSubs = () => (
  <div className="space-y-6">
    <div>
      <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground">
        <Languages className="h-6 w-6 text-primary" /> Multi-Language Subtitles
      </h1>
      <p className="text-sm text-muted-foreground mt-1">Reach global audiences with translated subtitles</p>
    </div>

    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      <div className="rounded-xl border border-border bg-card p-4 text-center">
        <Globe className="mx-auto h-5 w-5 text-primary" />
        <p className="mt-1 text-xl font-bold text-foreground">10</p>
        <p className="text-xs text-muted-foreground">Languages Available</p>
      </div>
      <div className="rounded-xl border border-border bg-card p-4 text-center">
        <Languages className="mx-auto h-5 w-5 text-emerald-500" />
        <p className="mt-1 text-xl font-bold text-foreground">7</p>
        <p className="text-xs text-muted-foreground">Translations Done</p>
      </div>
      <div className="rounded-xl border border-border bg-card p-4 text-center">
        <Check className="mx-auto h-5 w-5 text-amber-500" />
        <p className="mt-1 text-xl font-bold text-foreground">3</p>
        <p className="text-xs text-muted-foreground">Videos with Subs</p>
      </div>
    </div>

    <div className="space-y-3">
      {mockSubs.map((sub) => (
        <div key={sub.id} className="rounded-xl border border-border bg-card p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-foreground">{sub.video}</h3>
              <div className="flex flex-wrap gap-1 mt-1">
                {sub.langs.map((l) => (
                  <span key={l} className="rounded-full bg-primary/10 text-primary px-2 py-0.5 text-[10px] font-medium">{l}</span>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline"><Edit className="h-3.5 w-3.5 mr-1" /> Edit</Button>
              <Button size="sm" variant="outline"><Download className="h-3.5 w-3.5 mr-1" /> Download</Button>
              <Button size="sm"><Languages className="h-3.5 w-3.5 mr-1" /> Add Language</Button>
            </div>
          </div>
        </div>
      ))}
    </div>

    <div className="rounded-xl border border-border bg-card p-6">
      <h2 className="text-lg font-bold text-foreground mb-3">Supported Languages</h2>
      <div className="flex flex-wrap gap-2">
        {allLangs.map((lang) => (
          <span key={lang} className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs text-foreground">{lang}</span>
        ))}
      </div>
    </div>
  </div>
);

export default StudioMultiLangSubs;
