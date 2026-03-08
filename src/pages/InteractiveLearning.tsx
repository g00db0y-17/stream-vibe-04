import { useState, useEffect, useRef } from "react";
import {
  GraduationCap, ArrowLeft, Trophy, BookOpen, Award, ChevronRight, CheckCircle,
  Play, X, Plus, Upload, Trash2, Image, DollarSign, Edit, Users, Download,
  Smartphone, Wallet, CreditCard, CircleDollarSign, Check, Copy, Clock, Hash
} from "lucide-react";
import { Link } from "react-router-dom";
import Layout from "@/components/Layout";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";

const COURSE_PAYMENT_METHODS = [
  { id: "bkash", name: "bKash", label: "Number" },
  { id: "nagad", name: "Nagad", label: "Number" },
  { id: "paypal", name: "PayPal", label: "Email" },
  { id: "binance", name: "Binance", label: "ID" },
  { id: "stripe", name: "Stripe", label: "Card" },
];

const DEFAULT_PLATFORM_INFO: Record<string, string> = {
  bkash: "01XXXXXXXXX",
  nagad: "01XXXXXXXXX",
  paypal: "payment@streamvault.com",
  binance: "streamvault_pay",
};

interface Course {
  id: string;
  user_id: string;
  title: string;
  description: string;
  thumbnail_url: string | null;
  price: number;
  is_free: boolean;
  status: string;
  category: string;
  created_at: string;
  creator_name?: string;
  creator_avatar?: string;
  module_count?: number;
  enrollment_count?: number;
}

interface CourseModule {
  id: string;
  course_id: string;
  title: string;
  description: string;
  position: number;
  video_url: string | null;
  duration: string | null;
}

interface Enrollment {
  id: string;
  course_id: string;
  user_id: string;
  is_completed: boolean;
  completed_at: string | null;
}

const InteractiveLearning = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [activeCourse, setActiveCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<CourseModule[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [completedModuleIds, setCompletedModuleIds] = useState<string[]>([]);
  const [showCertificate, setShowCertificate] = useState<Course | null>(null);
  const [tab, setTab] = useState<"browse" | "my-courses">("browse");
  const certRef = useRef<HTMLDivElement>(null);

  // Create/Edit form state
  const [formTitle, setFormTitle] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formCategory, setFormCategory] = useState("General");
  const [formIsFree, setFormIsFree] = useState(true);
  const [formPrice, setFormPrice] = useState("0");
  const [formThumbnail, setFormThumbnail] = useState<File | null>(null);
  const [formThumbnailPreview, setFormThumbnailPreview] = useState<string | null>(null);
  const [formModules, setFormModules] = useState<{ title: string; description: string }[]>([
    { title: "", description: "" },
  ]);
  const [saving, setSaving] = useState(false);

  // Course payment modal state
  const [showCoursePayment, setShowCoursePayment] = useState(false);
  const [paymentCourse, setPaymentCourse] = useState<Course | null>(null);
  const [coursePayMethod, setCoursePayMethod] = useState<string | null>(null);
  const [coursePayStep, setCoursePayStep] = useState<"select" | "details" | "confirm">("select");
  const [courseTxId, setCourseTxId] = useState("");
  const [courseScreenshot, setCourseScreenshot] = useState<File | null>(null);
  const [courseScreenshotPreview, setCourseScreenshotPreview] = useState<string | null>(null);
  const [coursePayProcessing, setCoursePayProcessing] = useState(false);
  const [platformInfo, setPlatformInfo] = useState<Record<string, string>>(DEFAULT_PLATFORM_INFO);

  useEffect(() => {
    fetchCourses();
    if (user) fetchEnrollments();
    // Load platform payment info
    const loadSettings = async () => {
      const { data: settings } = await supabase
        .from("platform_settings")
        .select("key, value")
        .in("key", ["payment_bkash", "payment_nagad", "payment_paypal", "payment_binance"]);
      if (settings && settings.length > 0) {
        const info: Record<string, string> = { ...DEFAULT_PLATFORM_INFO };
        settings.forEach((s: any) => { info[s.key.replace("payment_", "")] = s.value; });
        setPlatformInfo(info);
      }
    };
    loadSettings();
  }, [user]);

  const fetchCourses = async () => {
    setLoading(true);
    const { data: coursesData } = await supabase
      .from("courses")
      .select("*")
      .eq("status", "published")
      .order("created_at", { ascending: false });

    if (coursesData && coursesData.length > 0) {
      const userIds = [...new Set(coursesData.map((c: any) => c.user_id))];
      const { data: profiles } = await supabase
        .from("profiles")
        .select("user_id, display_name, avatar_url")
        .in("user_id", userIds);

      const profileMap: Record<string, any> = {};
      profiles?.forEach((p: any) => { profileMap[p.user_id] = p; });

      // Get module counts
      const courseIds = coursesData.map((c: any) => c.id);
      const { data: modulesData } = await supabase
        .from("course_modules")
        .select("course_id")
        .in("course_id", courseIds);

      const moduleCountMap: Record<string, number> = {};
      modulesData?.forEach((m: any) => {
        moduleCountMap[m.course_id] = (moduleCountMap[m.course_id] || 0) + 1;
      });

      setCourses(
        coursesData.map((c: any) => ({
          ...c,
          creator_name: profileMap[c.user_id]?.display_name || "Unknown",
          creator_avatar: profileMap[c.user_id]?.avatar_url,
          module_count: moduleCountMap[c.id] || 0,
        }))
      );
    } else {
      setCourses([]);
    }
    setLoading(false);
  };

  const fetchEnrollments = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("course_enrollments")
      .select("*")
      .eq("user_id", user.id);
    setEnrollments(data || []);
  };

  const fetchModulesAndCompletions = async (course: Course) => {
    const { data: mods } = await supabase
      .from("course_modules")
      .select("*")
      .eq("course_id", course.id)
      .order("position");
    setModules(mods || []);

    if (user) {
      const enrollment = enrollments.find((e) => e.course_id === course.id);
      if (enrollment) {
        const { data: completions } = await supabase
          .from("module_completions")
          .select("module_id")
          .eq("enrollment_id", enrollment.id);
        setCompletedModuleIds(completions?.map((c: any) => c.module_id) || []);
      } else {
        setCompletedModuleIds([]);
      }
    }
  };

  const openCourse = async (course: Course) => {
    setActiveCourse(course);
    await fetchModulesAndCompletions(course);
  };

  const handleEnroll = async (course: Course) => {
    if (!user) { toast.error("Please login first!"); return; }

    // If paid course, show payment modal
    if (!course.is_free && course.price > 0) {
      setPaymentCourse(course);
      setCoursePayMethod(null);
      setCoursePayStep("select");
      setCourseTxId("");
      setCourseScreenshot(null);
      setCourseScreenshotPreview(null);
      setShowCoursePayment(true);
      return;
    }

    // Free course: enroll directly
    const { error } = await supabase
      .from("course_enrollments")
      .insert({ course_id: course.id, user_id: user.id });
    if (error) {
      if (error.code === "23505") toast.info("Already enrolled!");
      else toast.error("Enrollment failed");
      return;
    }
    toast.success("Enrolled successfully! 🎉");
    await fetchEnrollments();
  };

  const handleCourseFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("Max 5MB"); return; }
    setCourseScreenshot(file);
    const reader = new FileReader();
    reader.onload = () => setCourseScreenshotPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleCoursePaymentSubmit = async () => {
    if (!user || !paymentCourse || !coursePayMethod || !courseTxId.trim()) return;
    if (coursePayMethod !== "stripe" && !courseScreenshot) {
      toast.error("Please upload payment screenshot"); return;
    }
    setCoursePayProcessing(true);
    try {
      let screenshotUrl = "";
      if (courseScreenshot) {
        const ext = courseScreenshot.name.split(".").pop();
        const fileName = `${user.id}/course_${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage.from("verification-docs").upload(fileName, courseScreenshot);
        if (upErr) { toast.error("Upload failed"); setCoursePayProcessing(false); return; }
        const { data: urlData } = supabase.storage.from("verification-docs").getPublicUrl(fileName);
        screenshotUrl = urlData.publicUrl;
      }

      // Record payment (pending admin approval)
      await supabase.from("payments").insert({
        user_id: user.id,
        amount: paymentCourse.price,
        method: coursePayMethod,
        status: "pending",
        reference_number: courseTxId.trim(),
        note: `Course Purchase - ${paymentCourse.title} | CourseID: ${paymentCourse.id} | CreatorID: ${paymentCourse.user_id} | Screenshot: ${screenshotUrl}`,
      });

      toast.success("Payment submitted! You'll be enrolled after admin verifies your payment.");
      setShowCoursePayment(false);
    } catch {
      toast.error("Failed to submit payment");
    } finally {
      setCoursePayProcessing(false);
    }
  };

  const toggleModuleComplete = async (moduleId: string) => {
    if (!user || !activeCourse) return;
    const enrollment = enrollments.find((e) => e.course_id === activeCourse.id);
    if (!enrollment) {
      toast.error("Please enroll first!");
      return;
    }

    const isCompleted = completedModuleIds.includes(moduleId);
    if (isCompleted) {
      await supabase
        .from("module_completions")
        .delete()
        .eq("enrollment_id", enrollment.id)
        .eq("module_id", moduleId);
      setCompletedModuleIds((prev) => prev.filter((id) => id !== moduleId));
    } else {
      await supabase
        .from("module_completions")
        .insert({ enrollment_id: enrollment.id, module_id: moduleId });
      const newCompleted = [...completedModuleIds, moduleId];
      setCompletedModuleIds(newCompleted);

      // Check if all modules completed
      if (newCompleted.length === modules.length && modules.length > 0) {
        await supabase
          .from("course_enrollments")
          .update({ is_completed: true, completed_at: new Date().toISOString() })
          .eq("id", enrollment.id);
        setEnrollments((prev) =>
          prev.map((e) => (e.id === enrollment.id ? { ...e, is_completed: true, completed_at: new Date().toISOString() } : e))
        );
        toast.success("🎉 Course completed! Certificate earned!");
      }
    }
  };

  // Create / Edit course
  const resetForm = () => {
    setFormTitle("");
    setFormDesc("");
    setFormCategory("General");
    setFormIsFree(true);
    setFormPrice("0");
    setFormThumbnail(null);
    setFormThumbnailPreview(null);
    setFormModules([{ title: "", description: "" }]);
    setEditingCourse(null);
  };

  const openCreateModal = () => {
    resetForm();
    setShowCreateModal(true);
  };

  const openEditModal = async (course: Course) => {
    setEditingCourse(course);
    setFormTitle(course.title);
    setFormDesc(course.description);
    setFormCategory(course.category);
    setFormIsFree(course.is_free);
    setFormPrice(String(course.price));
    setFormThumbnailPreview(course.thumbnail_url);

    const { data: mods } = await supabase
      .from("course_modules")
      .select("*")
      .eq("course_id", course.id)
      .order("position");

    setFormModules(
      mods && mods.length > 0
        ? mods.map((m: any) => ({ title: m.title, description: m.description }))
        : [{ title: "", description: "" }]
    );
    setShowCreateModal(true);
  };

  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormThumbnail(file);
      setFormThumbnailPreview(URL.createObjectURL(file));
    }
  };

  const addModule = () => setFormModules((prev) => [...prev, { title: "", description: "" }]);
  const removeModule = (idx: number) => setFormModules((prev) => prev.filter((_, i) => i !== idx));
  const updateModule = (idx: number, field: "title" | "description", value: string) => {
    setFormModules((prev) => prev.map((m, i) => (i === idx ? { ...m, [field]: value } : m)));
  };

  const handleSaveCourse = async () => {
    if (!user) return;
    if (!formTitle.trim()) { toast.error("Course title required!"); return; }
    const validModules = formModules.filter((m) => m.title.trim());
    if (validModules.length === 0) { toast.error("Add at least 1 module!"); return; }

    setSaving(true);
    let thumbnailUrl = editingCourse?.thumbnail_url || null;

    // Upload thumbnail
    if (formThumbnail) {
      const ext = formThumbnail.name.split(".").pop();
      const path = `${user.id}/${Date.now()}.${ext}`;
      const { error: uploadErr } = await supabase.storage
        .from("course-thumbnails")
        .upload(path, formThumbnail);
      if (!uploadErr) {
        const { data: urlData } = supabase.storage.from("course-thumbnails").getPublicUrl(path);
        thumbnailUrl = urlData.publicUrl;
      }
    }

    if (editingCourse) {
      // Update course
      await supabase
        .from("courses")
        .update({
          title: formTitle,
          description: formDesc,
          category: formCategory,
          is_free: formIsFree,
          price: formIsFree ? 0 : Number(formPrice),
          thumbnail_url: thumbnailUrl,
        })
        .eq("id", editingCourse.id);

      // Delete old modules and re-insert
      await supabase.from("course_modules").delete().eq("course_id", editingCourse.id);
      const moduleInserts = validModules.map((m, i) => ({
        course_id: editingCourse.id,
        title: m.title,
        description: m.description,
        position: i,
      }));
      await supabase.from("course_modules").insert(moduleInserts);
      toast.success("Course updated!");
    } else {
      // Create course
      const { data: newCourse, error } = await supabase
        .from("courses")
        .insert({
          user_id: user.id,
          title: formTitle,
          description: formDesc,
          category: formCategory,
          is_free: formIsFree,
          price: formIsFree ? 0 : Number(formPrice),
          thumbnail_url: thumbnailUrl,
        })
        .select()
        .single();

      if (error || !newCourse) { toast.error("Failed to create course"); setSaving(false); return; }

      const moduleInserts = validModules.map((m, i) => ({
        course_id: newCourse.id,
        title: m.title,
        description: m.description,
        position: i,
      }));
      await supabase.from("course_modules").insert(moduleInserts);
      toast.success("Course created! 🎉");
    }

    setSaving(false);
    setShowCreateModal(false);
    resetForm();
    fetchCourses();
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (!confirm("Delete this course?")) return;
    await supabase.from("courses").delete().eq("id", courseId);
    toast.success("Course deleted");
    fetchCourses();
    if (activeCourse?.id === courseId) setActiveCourse(null);
  };

  // Certificate download
  const downloadCertificate = () => {
    if (!certRef.current) return;
    const printWindow = window.open("", "_blank");
    if (printWindow && certRef.current) {
      printWindow.document.write(`
        <html><head><title>Certificate</title>
        <style>
          body { margin: 0; display: flex; align-items: center; justify-content: center; min-height: 100vh; background: #f8f9fa; font-family: 'Georgia', serif; }
          .cert { width: 800px; padding: 60px; background: white; border: 3px solid #d4af37; position: relative; text-align: center; }
          .cert::before { content: ''; position: absolute; inset: 8px; border: 1px solid #d4af37; pointer-events: none; }
          .cert h1 { color: #d4af37; font-size: 42px; margin: 0; letter-spacing: 6px; }
          .cert h2 { color: #333; font-size: 24px; margin: 20px 0 5px; font-weight: normal; }
          .cert .name { font-size: 36px; color: #1a1a1a; margin: 15px 0; font-style: italic; border-bottom: 2px solid #d4af37; display: inline-block; padding: 0 30px 5px; }
          .cert .course-name { font-size: 22px; color: #555; margin: 10px 0; }
          .cert .date { color: #888; margin-top: 30px; font-size: 14px; }
          .cert .badge { font-size: 60px; margin: 20px 0; }
          @media print { body { background: white; } }
        </style></head><body>
        <div class="cert">
          <div class="badge">🏆</div>
          <h1>CERTIFICATE</h1>
          <h2>of Completion</h2>
          <p style="margin-top:30px;color:#666;">This is to certify that</p>
          <div class="name">${user?.email || "Student"}</div>
          <p style="color:#666;">has successfully completed the course</p>
          <div class="course-name"><strong>${showCertificate?.title || ""}</strong></div>
          <div class="date">Issued on ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</div>
          <div style="margin-top:40px;display:flex;justify-content:space-around;">
            <div><div style="border-top:1px solid #999;width:150px;margin:0 auto;"></div><p style="color:#888;font-size:12px;margin-top:5px;">Platform Signature</p></div>
            <div><div style="border-top:1px solid #999;width:150px;margin:0 auto;"></div><p style="color:#888;font-size:12px;margin-top:5px;">Certificate ID</p></div>
          </div>
        </div></body></html>
      `);
      printWindow.document.close();
      setTimeout(() => printWindow.print(), 500);
    }
  };

  const myCourses = courses.filter((c) => c.user_id === user?.id);
  const enrolledCourseIds = enrollments.map((e) => e.course_id);
  const myEnrolledCourses = courses.filter((c) => enrolledCourseIds.includes(c.id));
  const completedEnrollments = enrollments.filter((e) => e.is_completed);
  const completedCourses = courses.filter((c) => completedEnrollments.some((e) => e.course_id === c.id));

  return (
    <Layout>
      <div className="mx-auto max-w-6xl px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Link to="/" className="rounded-full p-2 hover:bg-secondary">
              <ArrowLeft className="h-5 w-5 text-muted-foreground" />
            </Link>
            <div>
              <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground">
                <GraduationCap className="h-7 w-7 text-primary" /> Interactive Learning
              </h1>
              <p className="text-sm text-muted-foreground">Create, learn, and earn certificates</p>
            </div>
          </div>
          {user && (
            <Button onClick={openCreateModal} className="gap-2">
              <Plus className="h-4 w-4" /> Create Course
            </Button>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-border bg-card p-4 text-center">
            <BookOpen className="mx-auto h-6 w-6 text-primary" />
            <p className="mt-1 text-xl font-bold text-foreground">{myEnrolledCourses.length}</p>
            <p className="text-xs text-muted-foreground">Enrolled</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 text-center">
            <Trophy className="mx-auto h-6 w-6 text-amber-500" />
            <p className="mt-1 text-xl font-bold text-foreground">{completedCourses.length}</p>
            <p className="text-xs text-muted-foreground">Completed</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 text-center">
            <Award className="mx-auto h-6 w-6 text-emerald-500" />
            <p className="mt-1 text-xl font-bold text-foreground">{completedCourses.length}</p>
            <p className="text-xs text-muted-foreground">Certificates</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 text-center">
            <Users className="mx-auto h-6 w-6 text-violet-500" />
            <p className="mt-1 text-xl font-bold text-foreground">{myCourses.length}</p>
            <p className="text-xs text-muted-foreground">My Courses</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-6 flex gap-2 border-b border-border">
          <button
            onClick={() => setTab("browse")}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${tab === "browse" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
          >
            Browse Courses
          </button>
          <button
            onClick={() => setTab("my-courses")}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${tab === "my-courses" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
          >
            My Courses
          </button>
        </div>

        {/* Active Course Detail */}
        {activeCourse && (
          <div className="mt-6 rounded-xl border border-border bg-card overflow-hidden">
            {activeCourse.thumbnail_url && (
              <img src={activeCourse.thumbnail_url} alt={activeCourse.title} className="w-full h-48 object-cover" />
            )}
            <div className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-bold text-foreground">{activeCourse.title}</h2>
                  <p className="text-sm text-muted-foreground mt-1">{activeCourse.description}</p>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-xs text-muted-foreground">by {activeCourse.creator_name}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${activeCourse.is_free ? "bg-emerald-500/10 text-emerald-500" : "bg-amber-500/10 text-amber-500"}`}>
                      {activeCourse.is_free ? "Free" : `$${activeCourse.price}`}
                    </span>
                    <span className="text-xs text-muted-foreground">{modules.length} modules</span>
                  </div>
                </div>
                <button onClick={() => setActiveCourse(null)} className="rounded-full p-2 hover:bg-secondary">
                  <X className="h-5 w-5 text-muted-foreground" />
                </button>
              </div>

              {/* Enroll button */}
              {user && !enrolledCourseIds.includes(activeCourse.id) && activeCourse.user_id !== user.id && (
                <Button onClick={() => handleEnroll(activeCourse)} className="mt-4 w-full">
                  {activeCourse.is_free ? "Enroll for Free" : `Enroll - $${activeCourse.price}`}
                </Button>
              )}

              {/* Progress bar */}
              {enrolledCourseIds.includes(activeCourse.id) && modules.length > 0 && (
                <div className="mt-4">
                  <div className="flex justify-between text-xs text-muted-foreground mb-1">
                    <span>{completedModuleIds.length}/{modules.length} completed</span>
                    <span>{Math.round((completedModuleIds.length / modules.length) * 100)}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-secondary overflow-hidden">
                    <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(completedModuleIds.length / modules.length) * 100}%` }} />
                  </div>
                </div>
              )}

              {/* Module list */}
              <div className="mt-4 space-y-1.5">
                {modules.map((mod) => {
                  const isEnrolled = enrolledCourseIds.includes(activeCourse.id);
                  const done = completedModuleIds.includes(mod.id);
                  return (
                    <button
                      key={mod.id}
                      onClick={() => isEnrolled && toggleModuleComplete(mod.id)}
                      disabled={!isEnrolled}
                      className={`flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors ${done ? "bg-primary/10" : isEnrolled ? "hover:bg-secondary" : "opacity-60"}`}
                    >
                      {done ? (
                        <CheckCircle className="h-5 w-5 shrink-0 text-primary" />
                      ) : (
                        <Play className="h-5 w-5 shrink-0 text-muted-foreground" />
                      )}
                      <div className="flex-1">
                        <span className={`text-sm ${done ? "text-primary font-medium" : "text-foreground"}`}>
                          Module {mod.position + 1}: {mod.title}
                        </span>
                        {mod.description && <p className="text-xs text-muted-foreground">{mod.description}</p>}
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </button>
                  );
                })}
              </div>

              {/* Course completed */}
              {enrollments.find((e) => e.course_id === activeCourse.id)?.is_completed && (
                <div className="mt-4 rounded-xl border border-primary/30 bg-primary/5 p-6 text-center">
                  <Award className="mx-auto h-12 w-12 text-primary" />
                  <p className="mt-2 text-lg font-bold text-foreground">🎉 Course Completed!</p>
                  <p className="text-sm text-muted-foreground">You've earned a certificate!</p>
                  <Button onClick={() => setShowCertificate(activeCourse)} variant="outline" className="mt-3 gap-2">
                    <Download className="h-4 w-4" /> View Certificate
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Browse tab */}
        {tab === "browse" && !activeCourse && (
          <div className="mt-6">
            {loading ? (
              <div className="text-center py-12 text-muted-foreground">Loading courses...</div>
            ) : courses.length === 0 ? (
              <div className="text-center py-12 rounded-xl border border-dashed border-border">
                <GraduationCap className="mx-auto h-12 w-12 text-muted-foreground/30" />
                <p className="mt-3 text-muted-foreground">No courses yet. Be the first to create one!</p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {courses.map((c) => {
                  const enrolled = enrolledCourseIds.includes(c.id);
                  const completed = completedEnrollments.some((e) => e.course_id === c.id);
                  return (
                    <div
                      key={c.id}
                      onClick={() => openCourse(c)}
                      className="rounded-xl border border-border bg-card overflow-hidden hover:shadow-md transition-all cursor-pointer group"
                    >
                      <div className="aspect-video bg-secondary relative overflow-hidden">
                        {c.thumbnail_url ? (
                          <img src={c.thumbnail_url} alt={c.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                        ) : (
                          <div className="flex items-center justify-center h-full">
                            <GraduationCap className="h-12 w-12 text-muted-foreground/30" />
                          </div>
                        )}
                        <span className={`absolute top-2 right-2 text-xs px-2 py-0.5 rounded-full font-medium ${c.is_free ? "bg-emerald-500 text-white" : "bg-amber-500 text-white"}`}>
                          {c.is_free ? "Free" : `$${c.price}`}
                        </span>
                        {completed && (
                          <span className="absolute top-2 left-2 text-xs px-2 py-0.5 rounded-full bg-primary text-primary-foreground font-medium">
                            ✓ Completed
                          </span>
                        )}
                      </div>
                      <div className="p-4">
                        <h3 className="font-bold text-foreground line-clamp-1">{c.title}</h3>
                        <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{c.description}</p>
                        <div className="flex items-center justify-between mt-3">
                          <span className="text-xs text-muted-foreground">{c.creator_name}</span>
                          <span className="text-xs text-muted-foreground">{c.module_count} modules</span>
                        </div>
                        {enrolled && !completed && (
                          <div className="mt-2 text-xs text-primary font-medium">📖 Enrolled</div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* My Courses tab */}
        {tab === "my-courses" && !activeCourse && (
          <div className="mt-6 space-y-6">
            {/* Courses I created */}
            <div>
              <h3 className="text-lg font-bold text-foreground mb-3">Courses I Created</h3>
              {myCourses.length === 0 ? (
                <div className="text-center py-8 rounded-xl border border-dashed border-border">
                  <p className="text-muted-foreground text-sm">You haven't created any courses yet</p>
                  <Button onClick={openCreateModal} variant="outline" className="mt-3 gap-2">
                    <Plus className="h-4 w-4" /> Create Your First Course
                  </Button>
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {myCourses.map((c) => (
                    <div key={c.id} className="rounded-xl border border-border bg-card p-4 flex items-center gap-3">
                      {c.thumbnail_url ? (
                        <img src={c.thumbnail_url} alt="" className="h-16 w-24 rounded-lg object-cover shrink-0" />
                      ) : (
                        <div className="h-16 w-24 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                          <GraduationCap className="h-6 w-6 text-muted-foreground/30" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground truncate">{c.title}</p>
                        <p className="text-xs text-muted-foreground">{c.module_count} modules • {c.is_free ? "Free" : `$${c.price}`}</p>
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => openEditModal(c)} className="p-2 rounded-full hover:bg-secondary"><Edit className="h-4 w-4 text-muted-foreground" /></button>
                        <button onClick={() => handleDeleteCourse(c.id)} className="p-2 rounded-full hover:bg-destructive/10"><Trash2 className="h-4 w-4 text-destructive" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Enrolled courses */}
            <div>
              <h3 className="text-lg font-bold text-foreground mb-3">Enrolled Courses</h3>
              {myEnrolledCourses.length === 0 ? (
                <div className="text-center py-8 rounded-xl border border-dashed border-border">
                  <p className="text-muted-foreground text-sm">You haven't enrolled in any courses yet</p>
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {myEnrolledCourses.map((c) => {
                    const enrollment = enrollments.find((e) => e.course_id === c.id);
                    return (
                      <div key={c.id} onClick={() => openCourse(c)} className="rounded-xl border border-border bg-card p-4 flex items-center gap-3 cursor-pointer hover:shadow-sm transition-all">
                        {c.thumbnail_url ? (
                          <img src={c.thumbnail_url} alt="" className="h-16 w-24 rounded-lg object-cover shrink-0" />
                        ) : (
                          <div className="h-16 w-24 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                            <GraduationCap className="h-6 w-6 text-muted-foreground/30" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground truncate">{c.title}</p>
                          <p className="text-xs text-muted-foreground">{c.creator_name}</p>
                          {enrollment?.is_completed && (
                            <span className="text-xs text-primary font-medium">✅ Completed</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Certificates */}
            <div>
              <h3 className="text-lg font-bold text-foreground mb-3">My Certificates</h3>
              {completedCourses.length === 0 ? (
                <div className="text-center py-8 rounded-xl border border-dashed border-border">
                  <Award className="mx-auto h-12 w-12 text-muted-foreground/30" />
                  <p className="mt-3 text-sm text-muted-foreground">Complete courses to earn certificates</p>
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {completedCourses.map((c) => (
                    <div
                      key={c.id}
                      onClick={() => setShowCertificate(c)}
                      className="rounded-xl border border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10 p-5 text-center cursor-pointer hover:shadow-md transition-all"
                    >
                      <Award className="mx-auto h-10 w-10 text-primary" />
                      <p className="mt-2 font-bold text-foreground">{c.title}</p>
                      <p className="text-xs text-muted-foreground">Certificate of Completion</p>
                      <Button variant="outline" size="sm" className="mt-3 gap-1">
                        <Download className="h-3 w-3" /> View & Download
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Create/Edit Course Modal */}
        <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingCourse ? "Edit Course" : "Create New Course"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              {/* Thumbnail */}
              <div>
                <label className="text-sm font-medium text-foreground">Course Thumbnail</label>
                <div className="mt-1 relative">
                  {formThumbnailPreview ? (
                    <div className="relative">
                      <img src={formThumbnailPreview} alt="" className="w-full h-40 object-cover rounded-xl" />
                      <button onClick={() => { setFormThumbnail(null); setFormThumbnailPreview(null); }} className="absolute top-2 right-2 p-1 bg-background/80 rounded-full">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex items-center justify-center h-40 rounded-xl border-2 border-dashed border-border cursor-pointer hover:border-primary/50 transition-colors">
                      <div className="text-center">
                        <Image className="mx-auto h-8 w-8 text-muted-foreground" />
                        <p className="text-xs text-muted-foreground mt-1">Click to upload thumbnail</p>
                      </div>
                      <input type="file" accept="image/*" className="hidden" onChange={handleThumbnailChange} />
                    </label>
                  )}
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="text-sm font-medium text-foreground">Title</label>
                <Input value={formTitle} onChange={(e) => setFormTitle(e.target.value)} placeholder="Course title..." className="mt-1" />
              </div>

              {/* Description */}
              <div>
                <label className="text-sm font-medium text-foreground">Description</label>
                <Textarea value={formDesc} onChange={(e) => setFormDesc(e.target.value)} placeholder="What will students learn..." className="mt-1" rows={3} />
              </div>

              {/* Category */}
              <div>
                <label className="text-sm font-medium text-foreground">Category</label>
                <Input value={formCategory} onChange={(e) => setFormCategory(e.target.value)} placeholder="e.g. Programming, Design..." className="mt-1" />
              </div>

              {/* Pricing */}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Switch checked={formIsFree} onCheckedChange={setFormIsFree} />
                  <span className="text-sm text-foreground">Free Course</span>
                </div>
                {!formIsFree && (
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                    <Input type="number" value={formPrice} onChange={(e) => setFormPrice(e.target.value)} className="w-24" min="0" step="0.01" />
                  </div>
                )}
              </div>

              {/* Modules */}
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-foreground">Modules / Lessons</label>
                  <button onClick={addModule} className="text-xs text-primary hover:underline flex items-center gap-1">
                    <Plus className="h-3 w-3" /> Add Module
                  </button>
                </div>
                <div className="mt-2 space-y-2">
                  {formModules.map((mod, idx) => (
                    <div key={idx} className="flex gap-2 items-start">
                      <span className="mt-2.5 text-xs text-muted-foreground font-bold w-6 text-center shrink-0">{idx + 1}</span>
                      <div className="flex-1 space-y-1">
                        <Input
                          value={mod.title}
                          onChange={(e) => updateModule(idx, "title", e.target.value)}
                          placeholder={`Module ${idx + 1} title`}
                          className="text-sm"
                        />
                        <Input
                          value={mod.description}
                          onChange={(e) => updateModule(idx, "description", e.target.value)}
                          placeholder="Description (optional)"
                          className="text-xs"
                        />
                      </div>
                      {formModules.length > 1 && (
                        <button onClick={() => removeModule(idx)} className="mt-2 p-1 hover:bg-destructive/10 rounded">
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <Button onClick={handleSaveCourse} disabled={saving} className="w-full">
                {saving ? "Saving..." : editingCourse ? "Update Course" : "Create Course"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Certificate Modal */}
        <Dialog open={!!showCertificate} onOpenChange={() => setShowCertificate(null)}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Certificate of Completion</DialogTitle>
            </DialogHeader>
            <div ref={certRef} className="relative border-4 border-[hsl(var(--primary))] rounded-xl p-8 sm:p-12 text-center bg-gradient-to-br from-card to-secondary/30">
              <div className="absolute inset-3 border border-primary/30 rounded-lg pointer-events-none" />
              <div className="text-6xl mb-4">🏆</div>
              <h2 className="text-3xl sm:text-4xl font-bold text-primary tracking-[0.2em] uppercase">Certificate</h2>
              <p className="text-lg text-muted-foreground mt-1">of Completion</p>
              <p className="mt-8 text-sm text-muted-foreground">This is to certify that</p>
              <p className="text-2xl sm:text-3xl font-bold text-foreground mt-2 italic border-b-2 border-primary inline-block px-8 pb-1">
                {user?.email || "Student"}
              </p>
              <p className="mt-4 text-sm text-muted-foreground">has successfully completed the course</p>
              <p className="text-xl font-bold text-foreground mt-2">"{showCertificate?.title}"</p>
              <p className="text-xs text-muted-foreground mt-6">
                Issued on {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
              </p>
              <div className="mt-8 flex justify-around">
                <div>
                  <div className="w-32 border-t border-muted-foreground mx-auto" />
                  <p className="text-xs text-muted-foreground mt-1">Platform Signature</p>
                </div>
                <div>
                  <div className="w-32 border-t border-muted-foreground mx-auto" />
                  <p className="text-xs text-muted-foreground mt-1">Certificate ID</p>
                </div>
              </div>
            </div>
            <Button onClick={downloadCertificate} className="w-full gap-2 mt-2">
              <Download className="h-4 w-4" /> Print / Download Certificate
            </Button>
          </DialogContent>
        </Dialog>
      </div>

      {/* Course Payment Modal */}
      {showCoursePayment && paymentCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-border p-5 sticky top-0 bg-card z-10 rounded-t-2xl">
              <div>
                <h3 className="text-lg font-bold text-foreground">
                  {coursePayStep === "select" ? "Payment Method" : coursePayStep === "details" ? "Payment Details" : "Confirm Payment"}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  📚 {paymentCourse.title} — ${paymentCourse.price}
                </p>
              </div>
              <button onClick={() => setShowCoursePayment(false)} className="rounded-full p-1.5 hover:bg-secondary">
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>

            {/* Step 1: Select method */}
            {coursePayStep === "select" && (
              <div className="p-5 space-y-3">
                {COURSE_PAYMENT_METHODS.map((m) => (
                  <button key={m.id} onClick={() => setCoursePayMethod(m.id)}
                    className={`w-full flex items-center gap-3 rounded-xl border-2 p-3.5 transition-all text-left ${
                      coursePayMethod === m.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"
                    }`}>
                    <CreditCard className="h-5 w-5 text-muted-foreground" />
                    <span className="text-sm font-semibold text-foreground flex-1">{m.name}</span>
                    {coursePayMethod === m.id && (
                      <div className="h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                        <Check className="h-3 w-3 text-primary-foreground" />
                      </div>
                    )}
                  </button>
                ))}
                <button onClick={() => coursePayMethod && setCoursePayStep("details")} disabled={!coursePayMethod}
                  className="w-full rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground hover:opacity-90 disabled:opacity-40">
                  Continue
                </button>
              </div>
            )}

            {/* Step 2: Payment details */}
            {coursePayStep === "details" && (() => {
              const method = COURSE_PAYMENT_METHODS.find(m => m.id === coursePayMethod);
              const detail = platformInfo[coursePayMethod || ""] || "Not configured";
              if (!method) return null;
              return (
                <div className="p-5 space-y-4">
                  <div className="rounded-xl border border-primary/30 bg-primary/5 p-4">
                    <p className="text-xs text-muted-foreground mb-1">
                      Send <span className="font-bold text-foreground">${paymentCourse.price}</span> to this {method.name} {method.label}:
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex-1 rounded-lg bg-background border border-border px-4 py-3">
                        <p className="text-lg font-bold text-foreground font-mono tracking-wider">{detail}</p>
                      </div>
                      <button onClick={() => { navigator.clipboard.writeText(detail); toast.success("Copied!"); }}
                        className="rounded-lg bg-secondary p-3 hover:bg-muted">
                        <Copy className="h-4 w-4 text-foreground" />
                      </button>
                    </div>
                  </div>
                  <div className="rounded-xl bg-secondary/50 p-4">
                    <p className="text-sm font-semibold text-foreground">Instructions:</p>
                    <ol className="text-xs text-muted-foreground space-y-1.5 list-decimal list-inside mt-2">
                      <li>Open <span className="font-semibold text-foreground">{method.name}</span> app</li>
                      <li>Send <span className="font-semibold text-foreground">${paymentCourse.price}</span></li>
                      <li>Take a screenshot</li>
                      <li>Upload screenshot + Transaction ID</li>
                    </ol>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setCoursePayStep("select")}
                      className="flex-1 rounded-full bg-secondary py-3 text-sm font-semibold text-foreground hover:bg-muted">Back</button>
                    <button onClick={() => setCoursePayStep("confirm")}
                      className="flex-1 rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground hover:opacity-90">I've Sent Payment</button>
                  </div>
                </div>
              );
            })()}

            {/* Step 3: Upload proof */}
            {coursePayStep === "confirm" && (
              <div className="p-5 space-y-4">
                <div>
                  <label className="text-sm font-semibold text-foreground">Transaction ID</label>
                  <input value={courseTxId} onChange={(e) => setCourseTxId(e.target.value)}
                    placeholder="Enter transaction ID..." maxLength={100}
                    className="mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-foreground">Screenshot</label>
                  {courseScreenshotPreview ? (
                    <div className="mt-1.5 relative rounded-xl border border-border overflow-hidden">
                      <img src={courseScreenshotPreview} alt="Screenshot" className="w-full max-h-48 object-contain bg-secondary" />
                      <button onClick={() => { setCourseScreenshot(null); setCourseScreenshotPreview(null); }}
                        className="absolute top-2 right-2 rounded-full bg-black/60 p-1 hover:bg-black/80">
                        <X className="h-4 w-4 text-white" />
                      </button>
                    </div>
                  ) : (
                    <label className="mt-1.5 flex flex-col items-center gap-2 rounded-xl border-2 border-dashed border-border bg-secondary/30 p-8 cursor-pointer hover:border-primary/30">
                      <Upload className="h-8 w-8 text-muted-foreground" />
                      <p className="text-xs text-muted-foreground">Click to upload</p>
                      <input type="file" accept="image/*" onChange={handleCourseFileChange} className="hidden" />
                    </label>
                  )}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setCoursePayStep("details")}
                    className="flex-1 rounded-full bg-secondary py-3 text-sm font-semibold text-foreground hover:bg-muted">Back</button>
                  <button onClick={handleCoursePaymentSubmit}
                    disabled={!courseTxId.trim() || (!courseScreenshot && coursePayMethod !== "stripe") || coursePayProcessing}
                    className="flex-1 rounded-full bg-primary py-3 text-sm font-bold text-primary-foreground hover:opacity-90 disabled:opacity-40">
                    {coursePayProcessing ? "Submitting..." : "Submit Payment"}
                  </button>
                </div>
                <p className="text-center text-[10px] text-muted-foreground">
                  Admin will verify payment, enroll you, and credit the creator (20% commission deducted)
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
};

export default InteractiveLearning;
