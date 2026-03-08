import { useState } from "react";
import { FlaskConical, Upload, BarChart3, Check, Image, Type, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";

const mockTests = [
  { id: 1, video: "How to Build a Website", status: "running", variants: 2, winner: null, ctr_a: 4.2, ctr_b: 6.8, views: 1240 },
  { id: 2, video: "React Tutorial Part 3", status: "completed", variants: 2, winner: "B", ctr_a: 3.1, ctr_b: 5.5, views: 3400 },
  { id: 3, video: "JavaScript Tips", status: "draft", variants: 0, winner: null, ctr_a: 0, ctr_b: 0, views: 0 },
];

const StudioABTesting = () => {
  const [activeTab, setActiveTab] = useState<"tests" | "create">("tests");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground">
          <FlaskConical className="h-6 w-6 text-primary" /> Video A/B Testing
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Test different thumbnails and titles to maximize your CTR</p>
      </div>

      <div className="flex gap-2">
        <Button variant={activeTab === "tests" ? "default" : "outline"} size="sm" onClick={() => setActiveTab("tests")}>
          <BarChart3 className="h-4 w-4 mr-1" /> My Tests
        </Button>
        <Button variant={activeTab === "create" ? "default" : "outline"} size="sm" onClick={() => setActiveTab("create")}>
          <FlaskConical className="h-4 w-4 mr-1" /> Create Test
        </Button>
      </div>

      {activeTab === "tests" ? (
        <div className="space-y-3">
          {mockTests.map((test) => (
            <div key={test.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-foreground">{test.video}</h3>
                  <p className="text-xs text-muted-foreground">{test.variants} variants • {test.views} views</p>
                </div>
                <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  test.status === "running" ? "bg-primary/10 text-primary" :
                  test.status === "completed" ? "bg-emerald-500/10 text-emerald-500" :
                  "bg-muted text-muted-foreground"
                }`}>
                  {test.status === "completed" && <Check className="h-3 w-3 mr-1" />}
                  {test.status}
                </span>
              </div>
              {test.status !== "draft" && (
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div className={`rounded-lg border p-3 ${test.winner === "A" ? "border-emerald-500 bg-emerald-500/5" : "border-border"}`}>
                    <p className="text-xs text-muted-foreground mb-1">Variant A</p>
                    <p className="text-lg font-bold text-foreground">{test.ctr_a}% CTR</p>
                  </div>
                  <div className={`rounded-lg border p-3 ${test.winner === "B" ? "border-emerald-500 bg-emerald-500/5" : "border-border"}`}>
                    <p className="text-xs text-muted-foreground mb-1">Variant B {test.winner === "B" && "🏆"}</p>
                    <p className="text-lg font-bold text-foreground">{test.ctr_b}% CTR</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-card p-6 space-y-5">
          <div>
            <label className="text-sm font-medium text-foreground">Select Video</label>
            <select className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground">
              <option>Choose a video...</option>
              <option>How to Build a Website</option>
              <option>React Tutorial Part 3</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-foreground flex items-center gap-1.5"><Image className="h-4 w-4" /> Thumbnail Variants</label>
            <div className="mt-2 grid grid-cols-2 gap-3">
              {["A", "B"].map((v) => (
                <div key={v} className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border p-6 hover:border-primary/40 cursor-pointer">
                  <Upload className="h-6 w-6 text-muted-foreground" />
                  <p className="text-xs text-muted-foreground">Upload Variant {v}</p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-foreground flex items-center gap-1.5"><Type className="h-4 w-4" /> Title Variants</label>
            <input placeholder="Title A" className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" />
            <input placeholder="Title B" className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" />
          </div>
          <Button className="w-full sm:w-auto">
            <TrendingUp className="h-4 w-4 mr-1" /> Start A/B Test
          </Button>
        </div>
      )}
    </div>
  );
};

export default StudioABTesting;
