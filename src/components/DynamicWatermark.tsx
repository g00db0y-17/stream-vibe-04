import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";

interface DynamicWatermarkProps {
  enabled: boolean;
}

const DynamicWatermark = ({ enabled }: DynamicWatermarkProps) => {
  const { user } = useAuth();
  const [position, setPosition] = useState({ x: 20, y: 20 });

  useEffect(() => {
    if (!enabled) return;
    const interval = setInterval(() => {
      setPosition({
        x: 10 + Math.random() * 70,
        y: 10 + Math.random() * 70,
      });
    }, 8000);
    return () => clearInterval(interval);
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    // Screen recording detection
    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        // Could pause video or show warning
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    // Detect screen capture API
    const detectCapture = async () => {
      try {
        if ('getDisplayMedia' in navigator.mediaDevices) {
          // Monitor for screen capture - passive detection
        }
      } catch {}
    };
    detectCapture();

    // Disable right-click on video
    const handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === "VIDEO") {
        e.preventDefault();
      }
    };
    document.addEventListener("contextmenu", handler);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      document.removeEventListener("contextmenu", handler);
    };
  }, [enabled]);

  if (!enabled) return null;

  const identifier = user?.email?.split("@")[0] || user?.id?.slice(0, 8) || "viewer";

  return (
    <div
      className="absolute pointer-events-none z-20 select-none transition-all duration-[3000ms] ease-in-out"
      style={{ left: `${position.x}%`, top: `${position.y}%` }}
    >
      <span className="text-[10px] font-mono text-foreground/10 rotate-[-15deg] block whitespace-nowrap">
        {identifier} • StreamVault
      </span>
    </div>
  );
};

export default DynamicWatermark;
