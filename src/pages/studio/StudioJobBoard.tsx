import { useState } from "react";
import { Briefcase, Search, Plus, MapPin, Clock, DollarSign, Send, Users } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const mockJobs = [
  { id: "1", title: "Video Editor Needed", type: "Freelance", budget: "$200-500", posted: "2 days ago", applications: 8, skills: ["Premiere Pro", "After Effects"] },
  { id: "2", title: "Thumbnail Designer", type: "Part-time", budget: "$50-100/video", posted: "1 day ago", applications: 15, skills: ["Photoshop", "Illustrator"] },
  { id: "3", title: "Content Writer / Scriptwriter", type: "Freelance", budget: "$100-300", posted: "3 hours ago", applications: 3, skills: ["Copywriting", "Research"] },
];

const StudioJobBoard = () => {
  const [showCreate, setShowCreate] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Creator Job Board</h1>
          <p className="mt-1 text-sm text-muted-foreground">Hire editors, designers, and collaborators</p>
        </div>
        <button onClick={() => setShowCreate(!showCreate)} className="flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
          <Plus className="h-4 w-4" /> Post Job
        </button>
      </div>

      {showCreate && (
        <div className="mt-4 rounded-xl border border-border bg-card p-5 space-y-4">
          <h3 className="font-semibold text-foreground">Create Job Posting</h3>
          <input placeholder="Job title..." className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground" />
          <textarea placeholder="Describe the role and requirements..." rows={4} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground" />
          <div className="grid gap-3 sm:grid-cols-3">
            <select className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground">
              <option>Freelance</option><option>Part-time</option><option>Full-time</option><option>Contract</option>
            </select>
            <input placeholder="Budget range" className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground" />
            <input placeholder="Required skills" className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground" />
          </div>
          <div className="flex gap-2">
            <button className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">Publish Job</button>
            <button onClick={() => setShowCreate(false)} className="rounded-full border border-border px-5 py-2 text-sm text-foreground hover:bg-secondary">Cancel</button>
          </div>
        </div>
      )}

      <Tabs defaultValue="browse" className="mt-6">
        <TabsList className="bg-secondary">
          <TabsTrigger value="browse">Browse Jobs</TabsTrigger>
          <TabsTrigger value="my-jobs">My Postings</TabsTrigger>
          <TabsTrigger value="applications">Applications</TabsTrigger>
          <TabsTrigger value="talent">Discover Talent</TabsTrigger>
        </TabsList>

        <TabsContent value="browse" className="mt-4 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input placeholder="Search jobs..." className="w-full rounded-lg border border-border bg-background pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground" />
          </div>
          {mockJobs.map((job) => (
            <div key={job.id} className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-foreground">{job.title}</h3>
                  <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Briefcase className="h-3 w-3" /> {job.type}</span>
                    <span className="flex items-center gap-1"><DollarSign className="h-3 w-3" /> {job.budget}</span>
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {job.posted}</span>
                    <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {job.applications} applications</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {job.skills.map((s) => (
                      <span key={s} className="rounded-full bg-secondary px-2.5 py-1 text-xs text-foreground">{s}</span>
                    ))}
                  </div>
                </div>
                <button className="flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90">
                  <Send className="h-3.5 w-3.5" /> Apply
                </button>
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="my-jobs" className="mt-4">
          <div className="flex flex-col items-center py-12">
            <Briefcase className="h-12 w-12 text-muted-foreground" />
            <p className="mt-3 text-sm text-muted-foreground">No job postings yet. Click "Post Job" to create one.</p>
          </div>
        </TabsContent>

        <TabsContent value="applications" className="mt-4">
          <div className="flex flex-col items-center py-12">
            <Send className="h-12 w-12 text-muted-foreground" />
            <p className="mt-3 text-sm text-muted-foreground">No applications received yet.</p>
          </div>
        </TabsContent>

        <TabsContent value="talent" className="mt-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {["Video Editors", "Graphic Designers", "Scriptwriters", "Voice Artists", "Animators", "Social Media Managers"].map((cat) => (
              <div key={cat} className="rounded-xl border border-border bg-card p-4 hover:border-primary/50 cursor-pointer transition-colors">
                <h3 className="font-semibold text-foreground">{cat}</h3>
                <p className="mt-1 text-xs text-muted-foreground">Browse available talent</p>
                <p className="mt-2 text-sm text-primary">12 available →</p>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default StudioJobBoard;
