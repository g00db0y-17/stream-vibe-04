import { useState } from "react";
import { Search, Menu, Upload, Bell, User, X, LogIn, LogOut, LayoutDashboard, Shield, Download, Mic, BarChart3, Eye, Users, History, Clock, ListVideo, HardDrive, DollarSign, Settings, CreditCard, TrendingUp, MessageSquare, Heart, Radio, UserCog, Pencil, Lock, Mail, Fingerprint, Smartphone, MonitorSmartphone, LogOut as LogOutAll, ChevronRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import VoiceControl from "@/components/VoiceControl";
import VoiceSearchModal from "@/components/VoiceSearchModal";
import GamificationWidget from "@/components/GamificationWidget";
import { useAdvancedFeatures } from "@/hooks/useAdvancedFeatures";

interface HeaderProps {
  onMenuToggle: () => void;
}

const Header = ({ onMenuToggle }: HeaderProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [voiceSearchOpen, setVoiceSearchOpen] = useState(false);
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { features } = useAdvancedFeatures();

  const handleVoiceCommand = (command: string, value?: string) => {
    if (command === "search" && value) {
      setSearchQuery(value);
      navigate(`/?search=${encodeURIComponent(value)}`);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex h-14 items-center justify-between gap-2 border-b border-border bg-background/95 px-3 backdrop-blur-md md:px-6">
      {/* Left */}
      <div className="flex items-center gap-2 md:gap-4">
        <button onClick={onMenuToggle} className="rounded-full p-2 transition-colors hover:bg-secondary" aria-label="Menu">
          <Menu className="h-5 w-5 text-foreground" />
        </button>
        <Link to="/" className="flex items-center gap-1.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <span className="font-heading text-sm font-extrabold text-primary-foreground">S</span>
          </div>
          <span className="hidden font-heading text-lg font-bold text-foreground sm:inline">
            Stream<span className="text-primary">Vault</span>
          </span>
        </Link>
      </div>

      {/* Center – Search */}
      <form onSubmit={handleSearch} className="hidden max-w-xl flex-1 items-center md:flex">
        <div className="flex flex-1 items-center overflow-hidden rounded-full border border-border bg-secondary">
          <input
            type="text"
            placeholder="Search videos..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent px-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <button type="submit" className="flex h-10 w-14 items-center justify-center border-l border-border bg-muted transition-colors hover:bg-surface-hover">
            <Search className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => setVoiceSearchOpen(true)}
          className="ml-2 flex h-10 w-10 items-center justify-center rounded-full bg-secondary hover:bg-muted transition-colors"
          title="Voice Search"
        >
          <Mic className="h-4 w-4 text-muted-foreground" />
        </button>
      </form>

      {/* Voice Search Modal */}
      <VoiceSearchModal open={voiceSearchOpen} onClose={() => setVoiceSearchOpen(false)} />

      {/* Voice Control */}
      <VoiceControl onCommand={handleVoiceCommand} enabled={features.voice_control} />

      {/* Gamification Widget */}
      <GamificationWidget enabled={features.gamification} />

      {/* Mobile search toggle */}
      <button onClick={() => setSearchOpen(!searchOpen)} className="rounded-full p-2 transition-colors hover:bg-secondary md:hidden">
        <Search className="h-5 w-5 text-foreground" />
      </button>

      {/* Right */}
      <div className="flex items-center gap-1">
        {user ? (
          <>
            <Link
              to="/install"
              className="hidden items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 sm:flex"
            >
              <Download className="h-4 w-4" />
              App Download
            </Link>
            <Link
              to="/upload"
              className="hidden items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-surface-hover sm:flex"
            >
              <Upload className="h-4 w-4" />
              Upload
            </Link>
            <button className="rounded-full p-2 transition-colors hover:bg-secondary">
              <Bell className="h-5 w-5 text-foreground" />
            </button>
            {/* Profile menu */}
            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="ml-1 flex h-8 w-8 items-center justify-center rounded-full bg-primary transition-opacity hover:opacity-90"
              >
                <span className="text-xs font-bold text-primary-foreground">
                  {(user.email || "U")[0].toUpperCase()}
                </span>
              </button>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="absolute right-0 top-10 z-50 w-64 rounded-xl border border-border bg-popover p-2 shadow-lg"
                  >
                    {/* User info */}
                    <div className="flex items-center gap-3 border-b border-border px-3 py-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                        {(user.email || "U")[0].toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">{user.email}</p>
                        <Link to={`/channel/${user.id}`} className="text-xs text-primary hover:underline" onClick={() => setMenuOpen(false)}>
                          View your channel
                        </Link>
                      </div>
                    </div>

                    <div className="py-1">
                      <Link to={`/channel/${user.id}`} onClick={() => setMenuOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-secondary">
                        <User className="h-4 w-4" /> Your Channel
                      </Link>
                      <Link to="/studio" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-secondary">
                        <LayoutDashboard className="h-4 w-4" /> Studio
                      </Link>
                      <Link to="/admin" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-secondary">
                        <Shield className="h-4 w-4" /> Admin Panel
                      </Link>
                    </div>

                    <div className="border-t border-border pt-1">
                      <button
                        onClick={() => { handleSignOut(); setMenuOpen(false); }}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-secondary"
                      >
                        <LogOut className="h-4 w-4" /> Sign out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </>
        ) : (
          <Link
            to="/login"
            className="flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <LogIn className="h-4 w-4" />
            Sign In
          </Link>
        )}
      </div>

      {/* Mobile search bar */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute inset-x-0 top-14 border-b border-border bg-background p-3 md:hidden"
          >
            <form onSubmit={handleSearch} className="flex items-center gap-2">
              <input
                autoFocus
                type="text"
                placeholder="Search videos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 rounded-full bg-secondary px-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              <button type="button" onClick={() => setSearchOpen(false)} className="rounded-full p-2 hover:bg-secondary">
                <X className="h-5 w-5 text-foreground" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Click outside to close menu */}
      {menuOpen && <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />}
    </header>
  );
};

export default Header;
