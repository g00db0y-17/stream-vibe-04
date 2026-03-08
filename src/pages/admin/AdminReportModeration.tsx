import { useState } from "react";
import { Flag, MessageCircle, AlertTriangle, CheckCircle, XCircle, Eye, Loader2, Shield } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const REPORT_REASONS = [
  "Spam or misleading",
  "Harmful or dangerous acts",
  "Hate speech or harassment",
  "Violence or graphic content",
  "Sexual content",
  "Copyright violation",
  "Privacy violation",
  "Other",
];

const mockReports = [
  { id: "1", type: "video", title: "Suspicious Tutorial Video", reason: "Spam or misleading", reporter: "user123", date: "2026-03-07", status: "pending" },
  { id: "2", type: "comment", title: "Offensive comment on Tech Review", reason: "Hate speech or harassment", reporter: "user456", date: "2026-03-06", status: "pending" },
  { id: "3", type: "video", title: "Copied Content", reason: "Copyright violation", reporter: "creator789", date: "2026-03-05", status: "reviewed" },
];

const AdminReportModeration = () => {
  const [activeTab, setActiveTab] = useState("queue");
  const [selectedReport, setSelectedReport] = useState<string | null>(null);

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Reporting & Moderation</h1>
      <p className="mt-1 text-sm text-muted-foreground">Review reported content and maintain platform safety</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-yellow-500" /><p className="text-sm text-muted-foreground">Pending</p></div>
          <p className="mt-2 text-2xl font-bold text-foreground">12</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-2"><Eye className="h-5 w-5 text-blue-500" /><p className="text-sm text-muted-foreground">Under Review</p></div>
          <p className="mt-2 text-2xl font-bold text-foreground">3</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-2"><CheckCircle className="h-5 w-5 text-green-500" /><p className="text-sm text-muted-foreground">Resolved</p></div>
          <p className="mt-2 text-2xl font-bold text-foreground">87</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-2"><XCircle className="h-5 w-5 text-red-500" /><p className="text-sm text-muted-foreground">Removed</p></div>
          <p className="mt-2 text-2xl font-bold text-foreground">15</p>
        </div>
      </div>

      <Tabs defaultValue="queue" className="mt-6">
        <TabsList className="bg-secondary">
          <TabsTrigger value="queue">Review Queue</TabsTrigger>
          <TabsTrigger value="resolved">Resolved</TabsTrigger>
          <TabsTrigger value="guidelines">Community Guidelines</TabsTrigger>
        </TabsList>

        <TabsContent value="queue" className="mt-4 space-y-3">
          {mockReports.filter(r => r.status === "pending").map((report) => (
            <div key={report.id} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${report.type === "video" ? "bg-red-500/10" : "bg-yellow-500/10"}`}>
                    {report.type === "video" ? <Flag className="h-5 w-5 text-red-500" /> : <MessageCircle className="h-5 w-5 text-yellow-500" />}
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{report.title}</p>
                    <p className="text-xs text-muted-foreground">Reason: {report.reason} • Reported by: {report.reporter} • {report.date}</p>
                    <span className="mt-1 inline-block rounded-full bg-secondary px-2 py-0.5 text-[10px] text-muted-foreground">{report.type}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="rounded-full bg-green-500/10 px-3 py-1.5 text-xs font-medium text-green-500 hover:bg-green-500/20">Approve</button>
                  <button className="rounded-full bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-500 hover:bg-red-500/20">Remove</button>
                  <button className="rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted">Dismiss</button>
                </div>
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="resolved" className="mt-4 space-y-3">
          {mockReports.filter(r => r.status === "reviewed").map((report) => (
            <div key={report.id} className="rounded-xl border border-border bg-card p-4 opacity-75">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <div>
                  <p className="font-medium text-foreground">{report.title}</p>
                  <p className="text-xs text-muted-foreground">{report.reason} • Resolved on {report.date}</p>
                </div>
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="guidelines" className="mt-4">
          <div className="rounded-xl border border-border bg-card p-5 space-y-4">
            <div className="flex items-center gap-2"><Shield className="h-5 w-5 text-primary" /><h3 className="font-semibold text-foreground">Community Guidelines</h3></div>
            <ul className="space-y-3 text-sm text-muted-foreground">
              {[
                "No spam, scams, or misleading content",
                "No hate speech, harassment, or bullying",
                "No violent or graphic content",
                "No sexually explicit material",
                "Respect copyright and intellectual property",
                "Protect privacy — don't share personal information",
                "No dangerous or harmful activities",
                "Follow local laws and regulations",
              ].map((g, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-0.5 text-primary">•</span> {g}
                </li>
              ))}
            </ul>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminReportModeration;
