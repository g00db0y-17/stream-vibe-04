import { useState } from "react";
import { GraduationCap, ArrowLeft, Trophy, BookOpen, Award, ChevronRight, CheckCircle, Play, X } from "lucide-react";
import { Link } from "react-router-dom";
import Layout from "@/components/Layout";
import { toast } from "sonner";

const MOCK_COURSES = [
  {
    id: "1", title: "Web Development Basics", lessons: 12, emoji: "💻",
    content: [
      "Introduction to HTML", "HTML Tags & Structure", "CSS Fundamentals", "CSS Flexbox & Grid",
      "JavaScript Basics", "DOM Manipulation", "Events & Listeners", "Responsive Design",
      "CSS Animations", "JavaScript ES6+", "APIs & Fetch", "Final Project",
    ],
  },
  {
    id: "2", title: "Digital Marketing 101", lessons: 8, emoji: "📱",
    content: [
      "Marketing Fundamentals", "Social Media Strategy", "Content Marketing", "SEO Basics",
      "Email Marketing", "Analytics & Metrics", "Paid Advertising", "Campaign Planning",
    ],
  },
  {
    id: "3", title: "Photography Masterclass", lessons: 15, emoji: "📷",
    content: [
      "Camera Basics", "Understanding Exposure", "Aperture & Depth", "Shutter Speed",
      "ISO & Noise", "Composition Rules", "Lighting Techniques", "Portrait Photography",
      "Landscape Photography", "Street Photography", "Photo Editing Basics", "Color Correction",
      "Advanced Editing", "Building Portfolio", "Final Assignment",
    ],
  },
  {
    id: "4", title: "Music Production", lessons: 10, emoji: "🎵",
    content: [
      "DAW Setup", "Understanding Sound", "Beat Making", "Melody & Harmony",
      "Sampling Techniques", "Mixing Basics", "EQ & Compression", "Effects & Processing",
      "Mastering", "Publishing Your Music",
    ],
  },
];

const InteractiveLearning = () => {
  const [enrolledCourses, setEnrolledCourses] = useState<Record<string, number[]>>({});
  const [activeCourse, setActiveCourse] = useState<string | null>(null);

  const handleStart = (courseId: string) => {
    if (!enrolledCourses[courseId]) {
      setEnrolledCourses((prev) => ({ ...prev, [courseId]: [] }));
      toast.success("Course enrolled!");
    }
    setActiveCourse(courseId);
  };

  const toggleLesson = (courseId: string, lessonIdx: number) => {
    setEnrolledCourses((prev) => {
      const completed = prev[courseId] || [];
      const updated = completed.includes(lessonIdx)
        ? completed.filter((i) => i !== lessonIdx)
        : [...completed, lessonIdx];
      return { ...prev, [courseId]: updated };
    });
  };

  const enrolledCount = Object.keys(enrolledCourses).length;
  const totalCompleted = Object.values(enrolledCourses).reduce((a, b) => a + b.length, 0);
  const totalLessons = Object.keys(enrolledCourses).reduce((a, id) => {
    const c = MOCK_COURSES.find((x) => x.id === id);
    return a + (c?.lessons || 0);
  }, 0);
  const completedCourses = MOCK_COURSES.filter(
    (c) => enrolledCourses[c.id]?.length === c.lessons
  );

  const course = activeCourse ? MOCK_COURSES.find((c) => c.id === activeCourse) : null;
  const courseCompleted = course ? enrolledCourses[course.id] || [] : [];

  return (
    <Layout>
      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="flex items-center gap-3 mb-6">
          <Link to="/" className="rounded-full p-2 hover:bg-secondary">
            <ArrowLeft className="h-5 w-5 text-muted-foreground" />
          </Link>
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground">
              <GraduationCap className="h-7 w-7 text-primary" /> Interactive Learning
            </h1>
            <p className="text-sm text-muted-foreground">
              Learn with in-video quizzes, track progress, earn certificates
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-border bg-card p-4 text-center">
            <BookOpen className="mx-auto h-6 w-6 text-primary" />
            <p className="mt-1 text-xl font-bold text-foreground">{enrolledCount}</p>
            <p className="text-xs text-muted-foreground">Enrolled Courses</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 text-center">
            <Trophy className="mx-auto h-6 w-6 text-amber-500" />
            <p className="mt-1 text-xl font-bold text-foreground">{totalCompleted}</p>
            <p className="text-xs text-muted-foreground">Lessons Completed</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 text-center">
            <Award className="mx-auto h-6 w-6 text-emerald-500" />
            <p className="mt-1 text-xl font-bold text-foreground">{completedCourses.length}</p>
            <p className="text-xs text-muted-foreground">Certificates</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 text-center">
            <GraduationCap className="mx-auto h-6 w-6 text-violet-500" />
            <p className="mt-1 text-xl font-bold text-foreground">
              {totalLessons > 0 ? Math.round((totalCompleted / totalLessons) * 100) : 0}%
            </p>
            <p className="text-xs text-muted-foreground">Avg Progress</p>
          </div>
        </div>

        {/* Course Detail View */}
        {course && (
          <div className="mt-6 rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{course.emoji}</span>
                <div>
                  <h2 className="text-lg font-bold text-foreground">{course.title}</h2>
                  <p className="text-xs text-muted-foreground">
                    {courseCompleted.length}/{course.lessons} lessons completed
                    {courseCompleted.length === course.lessons && " 🎉"}
                  </p>
                </div>
              </div>
              <button onClick={() => setActiveCourse(null)} className="rounded-full p-2 hover:bg-secondary">
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>

            <div className="mt-3 h-2 rounded-full bg-secondary overflow-hidden">
              <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(courseCompleted.length / course.lessons) * 100}%` }} />
            </div>

            <div className="mt-4 space-y-1.5">
              {course.content.map((lesson, idx) => {
                const done = courseCompleted.includes(idx);
                return (
                  <button
                    key={idx}
                    onClick={() => toggleLesson(course.id, idx)}
                    className={`flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors ${done ? "bg-primary/10" : "hover:bg-secondary"}`}
                  >
                    {done ? (
                      <CheckCircle className="h-5 w-5 shrink-0 text-primary" />
                    ) : (
                      <Play className="h-5 w-5 shrink-0 text-muted-foreground" />
                    )}
                    <span className={`text-sm ${done ? "text-primary font-medium" : "text-foreground"}`}>
                      Lesson {idx + 1}: {lesson}
                    </span>
                    <ChevronRight className="ml-auto h-4 w-4 text-muted-foreground" />
                  </button>
                );
              })}
            </div>

            {courseCompleted.length === course.lessons && (
              <div className="mt-4 rounded-xl border border-primary/30 bg-primary/5 p-4 text-center">
                <Award className="mx-auto h-10 w-10 text-primary" />
                <p className="mt-2 font-bold text-foreground">🎉 Course Completed!</p>
                <p className="text-sm text-muted-foreground">You've earned a certificate for {course.title}</p>
              </div>
            )}
          </div>
        )}

        {/* Available courses */}
        <h2 className="mt-8 text-lg font-bold text-foreground">Available Courses</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {MOCK_COURSES.map((c) => {
            const completed = enrolledCourses[c.id] || [];
            const progress = Math.round((completed.length / c.lessons) * 100);
            const isEnrolled = !!enrolledCourses[c.id];
            return (
              <div key={c.id} className="rounded-xl border border-border bg-card p-5 hover:shadow-md transition-all">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{c.emoji}</span>
                  <div className="flex-1">
                    <p className="font-bold text-foreground">{c.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {c.lessons} lessons • {progress}% complete
                    </p>
                  </div>
                  <button
                    onClick={() => handleStart(c.id)}
                    className="rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                  >
                    {isEnrolled ? "Continue" : "Start"}
                  </button>
                </div>
                <div className="mt-3 h-1.5 rounded-full bg-secondary overflow-hidden">
                  <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progress}%` }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Certificates */}
        <h2 className="mt-8 text-lg font-bold text-foreground">My Certificates</h2>
        {completedCourses.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-border p-12 text-center">
            <Award className="mx-auto h-12 w-12 text-muted-foreground/30" />
            <p className="mt-3 text-sm text-muted-foreground">
              Complete courses and quizzes to earn certificates
            </p>
          </div>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {completedCourses.map((c) => (
              <div key={c.id} className="rounded-xl border border-primary/30 bg-primary/5 p-5 text-center">
                <Award className="mx-auto h-10 w-10 text-primary" />
                <p className="mt-2 font-bold text-foreground">{c.title}</p>
                <p className="text-xs text-muted-foreground">Certificate of Completion</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default InteractiveLearning;
