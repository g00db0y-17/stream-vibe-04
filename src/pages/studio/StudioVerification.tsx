import { useState, useEffect } from "react";
import { BadgeCheck, Upload, FileText, CheckCircle, Clock, XCircle, Shield } from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const StudioVerification = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [request, setRequest] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [stats, setStats] = useState({ views: 0, subscribers: 0, videos: 0 });

  const [form, setForm] = useState({
    reason: "",
    document_type: "nid" as "nid" | "passport",
    document_file: null as File | null,
  });

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      const [profRes, reqRes, vidRes, subRes] = await Promise.all([
        supabase.from("profiles").select("*").eq("user_id", user.id).maybeSingle(),
        supabase.from("verification_requests").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
        supabase.from("videos").select("views").eq("user_id", user.id),
        supabase.rpc("get_subscriber_count", { _user_id: user.id }),
      ]);
      setProfile(profRes.data);
      setRequest(reqRes.data);
      const totalViews = (vidRes.data || []).reduce((s: number, v: any) => s + (v.views || 0), 0);
      setStats({ views: totalViews, subscribers: subRes.data || 0, videos: (vidRes.data || []).length });
      setLoading(false);
    };
    fetch();
  }, [user]);

  const handleSubmit = async () => {
    if (!user) return;
    if (!form.reason.trim()) { toast.error("কেন verify হতে চান তা লিখুন"); return; }
    if (!form.document_file) { toast.error("NID/Passport এর ছবি আপলোড করুন"); return; }

    setSubmitting(true);

    // Upload document
    const ext = form.document_file.name.split(".").pop();
    const path = `${user.id}/${Date.now()}.${ext}`;
    const { error: uploadErr } = await supabase.storage.from("verification-docs").upload(path, form.document_file);
    if (uploadErr) { toast.error("Document upload failed"); setSubmitting(false); return; }

    const { data: urlData } = supabase.storage.from("verification-docs").getPublicUrl(path);

    const { error } = await supabase.from("verification_requests").insert({
      user_id: user.id,
      reason: form.reason.trim(),
      document_url: urlData.publicUrl,
      document_type: form.document_type,
      total_views: stats.views,
      total_subscribers: stats.subscribers,
      status: "pending",
    } as any);

    if (!error) {
      toast.success("✅ Verification আবেদন জমা হয়েছে! Admin review করবে।");
      // Refresh request
      const { data } = await supabase.from("verification_requests").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle();
      setRequest(data);
      setShowForm(false);
    } else {
      toast.error("আবেদন জমা হয়নি, আবার চেষ্টা করুন");
    }
    setSubmitting(false);
  };

  if (loading) return <div className="flex justify-center py-12"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>;

  const isVerified = profile?.is_verified;

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Verification Badge</h1>
      <p className="mt-1 text-sm text-muted-foreground">Blue verified badge পেতে আবেদন করুন</p>

      {/* Already verified */}
      {isVerified && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-6 rounded-xl border border-blue-500/30 bg-blue-500/10 p-6">
          <div className="flex items-center gap-3">
            <BadgeCheck className="h-8 w-8 text-blue-400" />
            <div>
              <h2 className="font-heading text-lg font-bold text-foreground">You are Verified! ✅</h2>
              <p className="text-sm text-muted-foreground">আপনার চ্যানেলে blue verified badge আছে।</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Stats */}
      <div className="mt-6 grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-border bg-card p-4 text-center">
          <p className="text-2xl font-bold text-foreground">{stats.subscribers.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">Subscribers</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 text-center">
          <p className="text-2xl font-bold text-foreground">{stats.views.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">Total Views</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 text-center">
          <p className="text-2xl font-bold text-foreground">{stats.videos}</p>
          <p className="text-xs text-muted-foreground">Videos</p>
        </div>
      </div>

      {/* Existing request status */}
      {request && !isVerified && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-3">
            {request.status === "pending" && <Clock className="h-6 w-6 text-yellow-500" />}
            {request.status === "approved" && <CheckCircle className="h-6 w-6 text-green-500" />}
            {request.status === "rejected" && <XCircle className="h-6 w-6 text-destructive" />}
            <div>
              <h3 className="font-semibold text-foreground">
                {request.status === "pending" && "আবেদন Review হচ্ছে..."}
                {request.status === "approved" && "আবেদন Approved! ✅"}
                {request.status === "rejected" && "আবেদন Rejected ❌"}
              </h3>
              <p className="text-xs text-muted-foreground">
                Submitted: {new Date(request.created_at).toLocaleDateString("en-GB")}
                {request.document_type && ` • Document: ${request.document_type === "nid" ? "NID" : "Passport"}`}
              </p>
              {request.admin_note && (
                <p className="mt-1 rounded bg-secondary px-2 py-1 text-xs text-muted-foreground">
                  Admin Note: {request.admin_note}
                </p>
              )}
            </div>
          </div>
          {request.status === "rejected" && (
            <button onClick={() => setShowForm(true)} className="mt-3 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
              আবার আবেদন করুন
            </button>
          )}
        </motion.div>
      )}

      {/* Apply form */}
      {!isVerified && (!request || request.status === "rejected") && !showForm && !request?.status?.includes("pending") && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-6 rounded-xl border border-border bg-card p-6">
          <div className="flex items-start gap-3">
            <Shield className="mt-1 h-8 w-8 text-primary" />
            <div>
              <h2 className="font-heading text-lg font-bold text-foreground">Apply for Verification</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Blue verified badge পেতে আপনার NID বা Passport এর ছবি দিতে হবে।
                Views ও subscriber ভালো থাকলে দ্রুত approve হবে।
              </p>
              <button onClick={() => setShowForm(true)} className="mt-4 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
                Apply Now
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {showForm && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 rounded-xl border border-primary/30 bg-card p-6">
          <h3 className="font-heading text-lg font-bold text-foreground mb-1">
            <FileText className="mr-2 inline h-5 w-5" />Verification Application
          </h3>
          <p className="text-sm text-muted-foreground mb-5">সব তথ্য সঠিকভাবে দিন। ভুল তথ্য দিলে reject হবে।</p>

          <div className="space-y-4">
            {/* Document type */}
            <div>
              <label className="text-sm font-medium text-foreground">Document Type *</label>
              <div className="mt-2 flex gap-3">
                {([
                  { value: "nid", label: "🪪 NID (জাতীয় পরিচয়পত্র)" },
                  { value: "passport", label: "📕 Passport" },
                ] as const).map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setForm({ ...form, document_type: opt.value })}
                    className={`flex-1 rounded-lg border p-3 text-sm font-medium transition-colors ${
                      form.document_type === opt.value
                        ? "border-primary bg-primary/10 text-foreground"
                        : "border-border bg-secondary text-muted-foreground"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Upload document */}
            <div>
              <label className="text-sm font-medium text-foreground">
                {form.document_type === "nid" ? "NID" : "Passport"} এর ছবি আপলোড করুন *
              </label>
              <p className="text-xs text-muted-foreground">পরিষ্কার ছবি দিন যেখানে নাম ও ছবি স্পষ্ট দেখা যায়</p>
              <div className="mt-2">
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border bg-secondary p-6 text-sm text-muted-foreground hover:border-primary hover:bg-primary/5 transition-colors">
                  <Upload className="h-5 w-5" />
                  {form.document_file ? (
                    <span className="text-foreground font-medium">{form.document_file.name}</span>
                  ) : (
                    <span>ছবি সিলেক্ট করুন (JPG, PNG, PDF)</span>
                  )}
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        if (file.size > 10 * 1024 * 1024) { toast.error("File 10MB এর বেশি হবে না"); return; }
                        setForm({ ...form, document_file: file });
                      }
                    }}
                  />
                </label>
              </div>
            </div>

            {/* Reason */}
            <div>
              <label className="text-sm font-medium text-foreground">কেন Verify হতে চান? *</label>
              <textarea
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                rows={3}
                placeholder="আপনার চ্যানেল সম্পর্কে, কেন verified badge দরকার..."
                className="mt-1 w-full rounded-lg border border-border bg-secondary px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                maxLength={500}
              />
              <p className="text-xs text-muted-foreground text-right">{form.reason.length}/500</p>
            </div>

            {/* Channel stats summary */}
            <div className="rounded-lg bg-secondary/50 p-3">
              <p className="text-xs text-muted-foreground mb-1">আপনার Channel Stats (স্বয়ংক্রিয়ভাবে যুক্ত হবে):</p>
              <p className="text-xs text-foreground">
                📊 {stats.subscribers} subscribers • {stats.views.toLocaleString()} views • {stats.videos} videos
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
              >
                {submitting ? "Submitting..." : "Submit Application"}
              </button>
              <button
                onClick={() => setShowForm(false)}
                className="rounded-full bg-secondary px-6 py-2.5 text-sm font-medium text-foreground hover:bg-muted"
              >
                Cancel
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Requirements info */}
      <div className="mt-8 rounded-xl border border-border bg-card p-5">
        <h3 className="font-heading text-base font-bold text-foreground mb-3">Verification Requirements</h3>
        <div className="space-y-2 text-sm text-muted-foreground">
          <p>✅ Valid NID (জাতীয় পরিচয়পত্র) অথবা Passport এর স্পষ্ট ছবি</p>
          <p>✅ ভালো views ও subscriber থাকলে দ্রুত approve হবে</p>
          <p>✅ চ্যানেলে নিয়মিত content থাকতে হবে</p>
          <p>⚠️ ভুল বা নকল document দিলে আবেদন reject হবে</p>
          <p>⚠️ একাধিকবার নকল document দিলে অ্যাকাউন্ট ban হতে পারে</p>
        </div>
      </div>
    </div>
  );
};

export default StudioVerification;
