import { useState, useEffect } from "react";
import { Download, Smartphone, RefreshCw, CheckCircle, Monitor, Globe, Zap, Shield } from "lucide-react";
import { Link } from "react-router-dom";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const AppleIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
  </svg>
);

const Install = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [activeTab, setActiveTab] = useState<"pwa" | "ios">("pwa");

  useEffect(() => {
    const ua = navigator.userAgent;
    const isIOSDevice = /iPad|iPhone|iPod/.test(ua) && !(window as any).MSStream;
    setIsIOS(isIOSDevice);
    if (isIOSDevice) setActiveTab("ios");

    if (window.matchMedia("(display-mode: standalone)").matches) {
      setIsInstalled(true);
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handler);
    window.addEventListener("appinstalled", () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    });

    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") setIsInstalled(true);
    setDeferredPrompt(null);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center h-20 w-20 rounded-2xl bg-primary/20 mb-4">
            <Smartphone className="h-10 w-10 text-primary" />
          </div>
          <h1 className="font-heading text-3xl font-bold text-foreground">
            StreamVault App ডাউনলোড করুন
          </h1>
          <p className="mt-2 text-muted-foreground">
            আপনার পছন্দের প্ল্যাটফর্মে ইনস্টল করুন
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex gap-2 mb-4 bg-secondary rounded-xl p-1">
          <button
            onClick={() => setActiveTab("pwa")}
            className={`flex-1 flex items-center justify-center gap-2 rounded-lg py-3 text-sm font-semibold transition-all ${
              activeTab === "pwa"
                ? "bg-primary text-primary-foreground shadow-lg"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Globe className="h-4 w-4" />
            Web App (PWA)
          </button>
          <button
            onClick={() => setActiveTab("ios")}
            className={`flex-1 flex items-center justify-center gap-2 rounded-lg py-3 text-sm font-semibold transition-all ${
              activeTab === "ios"
                ? "bg-primary text-primary-foreground shadow-lg"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <AppleIcon />
            iOS App
          </button>
        </div>

        {/* PWA Tab */}
        {activeTab === "pwa" && (
          <div className="rounded-2xl border border-border bg-card p-6 space-y-6">
            {isInstalled ? (
              <div className="text-center py-6">
                <CheckCircle className="h-16 w-16 text-green-400 mx-auto mb-4" />
                <h2 className="font-heading text-xl font-bold text-foreground">অ্যাপ ইনস্টল হয়ে গেছে! ✅</h2>
                <p className="mt-2 text-sm text-muted-foreground">আপনার হোম স্ক্রিনে StreamVault অ্যাপ খুঁজে দেখুন</p>
                <Link to="/" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 font-semibold text-primary-foreground hover:bg-primary/90">
                  হোমে যান
                </Link>
              </div>
            ) : deferredPrompt ? (
              <div className="text-center py-4">
                <button onClick={handleInstall} className="w-full flex items-center justify-center gap-3 rounded-xl bg-primary px-6 py-4 text-lg font-bold text-primary-foreground hover:bg-primary/90 transition-all shadow-lg shadow-primary/30">
                  <Download className="h-6 w-6" />
                  অ্যাপ ডাউনলোড করুন
                </button>
                <p className="mt-3 text-xs text-muted-foreground">ফ্রি • কোনো স্টোরের দরকার নেই • অটো আপডেট</p>
              </div>
            ) : isIOS ? (
              <div className="space-y-4">
                <h2 className="font-heading text-lg font-semibold text-foreground">iPhone / iPad এ ইনস্টল করুন</h2>
                <div className="space-y-3">
                  <Step num={1} text='Safari ব্রাউজারে এই পেজ ওপেন করুন' />
                  <Step num={2} text='নিচে Share বাটনে (↑) ট্যাপ করুন' />
                  <Step num={3} text='"Add to Home Screen" সিলেক্ট করুন' />
                  <Step num={4} text='"Add" ট্যাপ করুন — ব্যস হয়ে গেছে!' />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <h2 className="font-heading text-lg font-semibold text-foreground">ইনস্টল করুন</h2>
                <div className="space-y-3">
                  <Step num={1} text='Chrome / Edge ব্রাউজারে এই পেজ ওপেন করুন' />
                  <Step num={2} text='ব্রাউজার মেনু (⋮) থেকে "Install App" বা "Add to Home Screen" সিলেক্ট করুন' />
                  <Step num={3} text='"Install" ট্যাপ করুন' />
                </div>
              </div>
            )}

            <div className="border-t border-border pt-6">
              <h3 className="text-sm font-semibold text-foreground mb-4">কেন ইনস্টল করবেন?</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Feature icon={RefreshCw} text="অটো আপডেট — সবসময় লেটেস্ট" />
                <Feature icon={Smartphone} text="মোবাইলে অ্যাপের মতো চলবে" />
                <Feature icon={Monitor} text="PC তেও ইনস্টল করা যায়" />
                <Feature icon={Download} text="এক ক্লিকে ফ্রি ডাউনলোড" />
              </div>
            </div>
          </div>
        )}

        {/* iOS Native Tab */}
        {activeTab === "ios" && (
          <div className="rounded-2xl border border-border bg-card p-6 space-y-6">
            <div className="text-center py-4">
              <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 mb-4">
                <span className="text-white"><AppleIcon /></span>
              </div>
              <h2 className="font-heading text-xl font-bold text-foreground">StreamVault for iOS</h2>
              <p className="mt-2 text-sm text-muted-foreground">iPhone ও iPad এর জন্য নেটিভ অ্যাপ</p>

              <div className="mt-6 space-y-3">
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    alert("App Store এ শীঘ্রই আসছে! এখনকার জন্য PWA ভার্সন ইনস্টল করুন।");
                  }}
                  className="w-full flex items-center justify-center gap-3 rounded-xl bg-foreground px-6 py-4 text-lg font-bold text-background hover:opacity-90 transition-all"
                >
                  <AppleIcon />
                  App Store থেকে ডাউনলোড
                </a>
                <p className="text-xs text-muted-foreground">🔜 শীঘ্রই আসছে — Coming Soon</p>
              </div>

              {/* TestFlight Beta */}
              <div className="mt-6 rounded-xl border border-blue-500/30 bg-blue-500/10 p-4">
                <div className="flex items-center gap-2 justify-center mb-2">
                  <Zap className="h-4 w-4 text-blue-400" />
                  <span className="text-sm font-semibold text-blue-400">Beta Access</span>
                </div>
                <p className="text-xs text-muted-foreground">TestFlight দিয়ে বিটা ভার্সন ট্রাই করুন — আগে আগে নতুন ফিচার পাবেন</p>
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    alert("TestFlight লিংক শীঘ্রই দেওয়া হবে!");
                  }}
                  className="mt-3 inline-flex items-center gap-2 rounded-lg bg-blue-500 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-600 transition-all"
                >
                  TestFlight Join করুন
                </a>
              </div>
            </div>

            <div className="border-t border-border pt-6">
              <h3 className="text-sm font-semibold text-foreground mb-4">iOS অ্যাপের সুবিধা</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Feature icon={Zap} text="নেটিভ পারফরমেন্স" />
                <Feature icon={Shield} text="Face ID / Touch ID সাপোর্ট" />
                <Feature icon={Download} text="অফলাইনে ভিডিও দেখুন" />
                <Feature icon={Smartphone} text="Push Notification" />
              </div>
            </div>

            <div className="border-t border-border pt-4">
              <h3 className="text-xs font-semibold text-muted-foreground mb-2">সিস্টেম রিকুয়ারমেন্ট</h3>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-secondary px-3 py-1 text-xs text-muted-foreground">iOS 16.0+</span>
                <span className="rounded-full bg-secondary px-3 py-1 text-xs text-muted-foreground">iPhone 8+</span>
                <span className="rounded-full bg-secondary px-3 py-1 text-xs text-muted-foreground">iPad Air 3+</span>
                <span className="rounded-full bg-secondary px-3 py-1 text-xs text-muted-foreground">~45 MB</span>
              </div>
            </div>
          </div>
        )}

        <p className="mt-4 text-center text-xs text-muted-foreground">
          <Link to="/" className="text-primary hover:underline">← হোমে ফিরে যান</Link>
        </p>
      </div>
    </div>
  );
};

const Step = ({ num, text }: { num: number; text: string }) => (
  <div className="flex items-start gap-3">
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">{num}</span>
    <p className="text-sm text-muted-foreground pt-1">{text}</p>
  </div>
);

const Feature = ({ icon: Icon, text }: { icon: any; text: string }) => (
  <div className="flex items-center gap-2 rounded-lg bg-secondary px-3 py-2">
    <Icon className="h-4 w-4 text-primary" />
    <span className="text-xs text-foreground">{text}</span>
  </div>
);

export default Install;