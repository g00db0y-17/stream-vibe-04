import { useState, useEffect } from "react";
import { Link, useNavigate, Outlet, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, Film, BarChart3, DollarSign, Users, Subtitles, 
  ShieldCheck, Paintbrush, Music, Settings, MessageSquare, Menu, Upload, ChevronLeft, BadgeCheck, Lightbulb,
  FlaskConical, Handshake, ShieldAlert, Sparkles, Languages, BookOpen, Scissors, Heart, Trophy, Mail, Rocket,
  Store, Video, Crown, Bell, Medal, Compass, Briefcase, Brain, Wallet,
  GraduationCap, CalendarClock, Megaphone, Clapperboard, Wand2, Scissors as ScissorsIcon, Gift
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";

const studioLinks = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/studio" },
  { icon: Film, label: "Content", href: "/studio/content" },
  { icon: BarChart3, label: "Analytics", href: "/studio/analytics" },
  { icon: Users, label: "Community", href: "/studio/community" },
  { icon: Subtitles, label: "Subtitles", href: "/studio/subtitles" },
  { icon: ShieldCheck, label: "Content detection", href: "/studio/detection" },
  { icon: DollarSign, label: "Earn", href: "/studio/monetization" },
  { icon: Wallet, label: "Billing & Wallet", href: "/studio/billing" },
  { icon: DollarSign, label: "Creator Wallet", href: "/studio/wallet" },
  { icon: BadgeCheck, label: "Verification", href: "/studio/verification" },
  { icon: Paintbrush, label: "Customization", href: "/studio/customization" },
  { icon: Music, label: "Audio library", href: "/studio/audio" },
  { icon: Lightbulb, label: "Content Ideas", href: "/studio/ideas" },
  { icon: FlaskConical, label: "A/B Testing", href: "/studio/ab-testing" },
  { icon: Handshake, label: "Brand Collabs", href: "/studio/brand-collab" },
  { icon: ShieldAlert, label: "Copyright", href: "/studio/copyright-protection" },
  { icon: Users, label: "Creator Collab", href: "/studio/creator-collab" },
  { icon: Sparkles, label: "AI Optimization", href: "/studio/ai-optimization" },
  { icon: Languages, label: "Multi-Lang Subs", href: "/studio/multi-lang-subs" },
  { icon: BookOpen, label: "Chapter Editor", href: "/studio/chapter-editor" },
  { icon: Scissors, label: "Auto Shorts", href: "/studio/auto-shorts" },
  { icon: Heart, label: "Live Donations", href: "/studio/live-donations" },
  { icon: Trophy, label: "Leaderboard", href: "/studio/leaderboard" },
  { icon: Mail, label: "Fan Inbox", href: "/studio/fan-inbox" },
  { icon: Rocket, label: "Boost Campaigns", href: "/studio/boost" },
  { icon: Store, label: "Sponsorships", href: "/studio/sponsor-marketplace" },
  { icon: Video, label: "Video Editor", href: "/studio/video-editor" },
  { icon: Crown, label: "Fan Club", href: "/studio/fan-club" },
  { icon: Bell, label: "Notifications", href: "/studio/notifications" },
  { icon: Medal, label: "Talent Ranking", href: "/studio/talent-ranking" },
  { icon: Compass, label: "VR & 360°", href: "/studio/vr-video" },
  { icon: Briefcase, label: "Job Board", href: "/studio/job-board" },
  { icon: Brain, label: "Sentiment AI", href: "/studio/sentiment-ai" },
  { icon: GraduationCap, label: "Creator Academy", href: "/studio/creator-academy" },
  { icon: CalendarClock, label: "Content Scheduler", href: "/studio/content-scheduler" },
  { icon: Megaphone, label: "Community Posts", href: "/studio/community-posts" },
  { icon: Clapperboard, label: "Premiere", href: "/studio/premiere" },
  { icon: Wand2, label: "AI Enhancer", href: "/studio/ai-enhancer" },
  { icon: ScissorsIcon, label: "Clip Generator", href: "/studio/clip-generator" },
  { icon: Gift, label: "Viewer Loyalty", href: "/studio/viewer-loyalty" },
];

const bottomLinks = [
  { icon: Settings, label: "Settings", href: "/studio/settings" },
  { icon: MessageSquare, label: "Send feedback", href: "/studio/support" },
];

const StudioLayout = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    if (!loading && !user) navigate("/login");
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col border-r border-border bg-background transition-all duration-300 lg:static",
          sidebarOpen ? "w-60" : "w-[72px]",
          !sidebarOpen && "max-lg:-translate-x-full"
        )}
      >
        {/* Logo */}
        <div className="flex h-14 items-center gap-2 border-b border-border px-3">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="rounded-full p-2 hover:bg-secondary">
            <Menu className="h-5 w-5 text-foreground" />
          </button>
          {sidebarOpen && (
            <Link to="/" className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary">
                <span className="text-xs font-extrabold text-primary-foreground">▶</span>
              </div>
              <span className="font-heading text-base font-bold text-foreground">Studio</span>
            </Link>
          )}
        </div>

        {/* Channel info */}
        <div className={cn(
          "flex items-center gap-3 border-b border-border px-3 py-3",
          !sidebarOpen && "justify-center"
        )}>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
            {(user?.email || "U")[0].toUpperCase()}
          </div>
          {sidebarOpen && (
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-foreground">Your channel</p>
              <p className="truncate text-xs text-muted-foreground">{user?.user_metadata?.display_name || user?.email?.split("@")[0]}</p>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-2 py-2 scrollbar-hide">
          {studioLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              onClick={() => window.innerWidth < 1024 && setSidebarOpen(false)}
              title={!sidebarOpen ? link.label : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                location.pathname === link.href
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                !sidebarOpen && "justify-center px-2"
              )}
            >
              <link.icon className="h-5 w-5 shrink-0" />
              {sidebarOpen && <span className="truncate">{link.label}</span>}
            </Link>
          ))}
        </nav>

        {/* Bottom links */}
        <div className="border-t border-border px-2 py-2">
          {bottomLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              title={!sidebarOpen ? link.label : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
                location.pathname === link.href && "bg-secondary text-foreground",
                !sidebarOpen && "justify-center px-2"
              )}
            >
              <link.icon className="h-5 w-5 shrink-0" />
              {sidebarOpen && <span className="truncate">{link.label}</span>}
            </Link>
          ))}
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-background/60 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex h-14 items-center gap-3 border-b border-border px-4">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="rounded-full p-2 hover:bg-secondary lg:hidden">
            <Menu className="h-5 w-5 text-foreground" />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-2">
            <Link to="/upload" className="flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
              <Upload className="h-4 w-4" />
              <span className="hidden sm:inline">Upload</span>
            </Link>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default StudioLayout;
