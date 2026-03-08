import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface DynamicWatermarkProps {
  enabled: boolean;
}

interface LogoOverlaySettings {
  enabled: boolean;
  logoUrl: string;
  position: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  size: number; // px
  opacity: number; // 0-100
}

const POSITION_CLASSES: Record<string, string> = {
  "top-left": "top-3 left-3",
  "top-right": "top-3 right-3",
  "bottom-left": "bottom-14 left-3",
  "bottom-right": "bottom-14 right-3",
};

const DynamicWatermark = ({ enabled }: DynamicWatermarkProps) => {
  const [settings, setSettings] = useState<LogoOverlaySettings>({
    enabled: false,
    logoUrl: "",
    position: "bottom-right",
    size: 48,
    opacity: 60,
  });

  useEffect(() => {
    if (!enabled) return;
    const fetchSettings = async () => {
      const { data } = await supabase
        .from("platform_settings")
        .select("key, value")
        .in("key", [
          "logo_overlay_enabled",
          "logo_overlay_url",
          "logo_overlay_position",
          "logo_overlay_size",
          "logo_overlay_opacity",
        ]);
      if (!data) return;
      const map: Record<string, string> = {};
      data.forEach((d) => { map[d.key] = d.value; });
      setSettings({
        enabled: map.logo_overlay_enabled === "true",
        logoUrl: map.logo_overlay_url || "",
        position: (map.logo_overlay_position as any) || "bottom-right",
        size: Number(map.logo_overlay_size) || 48,
        opacity: Number(map.logo_overlay_opacity) || 60,
      });
    };
    fetchSettings();
  }, [enabled]);

  if (!enabled || !settings.enabled || !settings.logoUrl) return null;

  return (
    <div
      className={`absolute pointer-events-none z-20 select-none ${POSITION_CLASSES[settings.position] || POSITION_CLASSES["bottom-right"]}`}
    >
      <img
        src={settings.logoUrl}
        alt="Site Logo"
        style={{
          width: `${settings.size}px`,
          height: "auto",
          opacity: settings.opacity / 100,
        }}
        className="drop-shadow-sm"
        draggable={false}
      />
    </div>
  );
};

export default DynamicWatermark;
