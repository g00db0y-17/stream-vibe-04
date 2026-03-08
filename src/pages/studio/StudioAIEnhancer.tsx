import { Sparkles, Sliders, Eye, Palette, Volume2, Zap, ToggleLeft } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useState } from "react";

const StudioAIEnhancer = () => {
  const [autoEnhance, setAutoEnhance] = useState(false);
  const [noiseReduction, setNoiseReduction] = useState(true);
  const [colorOptimize, setColorOptimize] = useState(true);
  const [brightnessAdjust, setBrightnessAdjust] = useState(false);

  const features = [
    { label: "Auto Enhancement", desc: "Automatically enhance all new uploads", icon: Zap, checked: autoEnhance, onChange: setAutoEnhance },
    { label: "Noise Reduction", desc: "Reduce background noise and grain", icon: Volume2, checked: noiseReduction, onChange: setNoiseReduction },
    { label: "Color Optimization", desc: "AI-powered color correction and grading", icon: Palette, checked: colorOptimize, onChange: setColorOptimize },
    { label: "Brightness Adjustment", desc: "Auto-adjust brightness and contrast", icon: Eye, checked: brightnessAdjust, onChange: setBrightnessAdjust },
  ];

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">AI Video Enhancer</h1>
      <p className="mt-1 text-sm text-muted-foreground">Automatically improve video quality with AI</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-4">
          <Sparkles className="h-5 w-5 text-primary" />
          <p className="mt-2 text-sm text-muted-foreground">Videos Enhanced</p>
          <p className="text-2xl font-bold text-foreground">18</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <Eye className="h-5 w-5 text-primary" />
          <p className="mt-2 text-sm text-muted-foreground">Quality Improvement</p>
          <p className="text-2xl font-bold text-green-500">+34%</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <Sliders className="h-5 w-5 text-primary" />
          <p className="mt-2 text-sm text-muted-foreground">Processing Queue</p>
          <p className="text-2xl font-bold text-foreground">0</p>
        </div>
      </div>

      <h2 className="mt-8 font-heading text-lg font-bold text-foreground">Enhancement Settings</h2>
      <div className="mt-3 space-y-3">
        {features.map((f) => (
          <div key={f.label} className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <f.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium text-foreground">{f.label}</p>
                <p className="text-xs text-muted-foreground">{f.desc}</p>
              </div>
            </div>
            <Switch checked={f.checked} onCheckedChange={f.onChange} />
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-xl border border-primary/20 bg-primary/5 p-5">
        <div className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-primary" /><h3 className="font-semibold text-foreground">How it works</h3></div>
        <p className="mt-2 text-sm text-muted-foreground">Our AI analyzes your video frames, audio, and color profiles to apply intelligent enhancements. The original file is always preserved — enhancements are applied as a separate processing layer.</p>
      </div>
    </div>
  );
};

export default StudioAIEnhancer;
