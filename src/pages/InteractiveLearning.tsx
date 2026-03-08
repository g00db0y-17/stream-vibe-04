import { useState } from "react";
import { GraduationCap, ArrowLeft, Trophy, BookOpen, Award } from "lucide-react";
import { Link } from "react-router-dom";
import Layout from "@/components/Layout";

const MOCK_COURSES = [
  { id: "1", title: "Web Development Basics", lessons: 12, progress: 0, emoji: "💻" },
  { id: "2", title: "Digital Marketing 101", lessons: 8, progress: 0, emoji: "📱" },
  { id: "3", title: "Photography Masterclass", lessons: 15, progress: 0, emoji: "📷" },
  { id: "4", title: "Music Production", lessons: 10, progress: 0, emoji: "🎵" },
];

const InteractiveLearning = () => {
  const [stats] = useState({ courses: 0, quizzes: 0, certificates: 0, score: 0 });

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
            <p className="mt-1 text-xl font-bold text-foreground">{stats.courses}</p>
            <p className="text-xs text-muted-foreground">Enrolled Courses</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 text-center">
            <Trophy className="mx-auto h-6 w-6 text-amber-500" />
            <p className="mt-1 text-xl font-bold text-foreground">{stats.quizzes}</p>
            <p className="text-xs text-muted-foreground">Quizzes Completed</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 text-center">
            <Award className="mx-auto h-6 w-6 text-emerald-500" />
            <p className="mt-1 text-xl font-bold text-foreground">{stats.certificates}</p>
            <p className="text-xs text-muted-foreground">Certificates</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 text-center">
            <GraduationCap className="mx-auto h-6 w-6 text-violet-500" />
            <p className="mt-1 text-xl font-bold text-foreground">{stats.score}%</p>
            <p className="text-xs text-muted-foreground">Avg Score</p>
          </div>
        </div>

        {/* Available courses */}
        <h2 className="mt-8 text-lg font-bold text-foreground">Available Courses</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {MOCK_COURSES.map((course) => (
            <div
              key={course.id}
              className="rounded-xl border border-border bg-card p-5 hover:shadow-md transition-all"
            >
              <div className="flex items-center gap-3">
                <span className="text-3xl">{course.emoji}</span>
                <div className="flex-1">
                  <p className="font-bold text-foreground">{course.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {course.lessons} lessons • {course.progress}% complete
                  </p>
                </div>
                <button className="rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90">
                  Start
                </button>
              </div>
              <div className="mt-3 h-1.5 rounded-full bg-secondary overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${course.progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Empty state for certificates */}
        <h2 className="mt-8 text-lg font-bold text-foreground">My Certificates</h2>
        <div className="mt-4 rounded-xl border border-dashed border-border p-12 text-center">
          <Award className="mx-auto h-12 w-12 text-muted-foreground/30" />
          <p className="mt-3 text-sm text-muted-foreground">
            Complete courses and quizzes to earn certificates
          </p>
        </div>
      </div>
    </Layout>
  );
};

export default InteractiveLearning;
