import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export const useAdvancedFeatures = () => {
  const [features, setFeatures] = useState<Record<string, boolean>>({
    interactive_video: false,
    watch_party: false,
    ai_highlights: false,
    voice_control: false,
    creator_crowdfunding: false,
    ai_dubbing: false,
    shorts_reels: false,
    ai_chapters: false,
    gamification: false,
    anti_piracy: false,
    offline_download: false,
    geo_restriction: false,
    age_restriction: false,
    ai_video_seo: false,
    hashtag_trending: false,
    ai_comment_moderation: false,
    smart_playlist: false,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase.from("platform_settings").select("key, value").like("key", "advanced_%");
      const map: Record<string, boolean> = { ...features };
      (data || []).forEach((d: any) => {
        const key = d.key.replace("advanced_", "");
        if (key in map) map[key] = d.value === "true";
      });
      setFeatures(map);
      setLoading(false);
    };
    fetch();
  }, []);

  return { features, loading };
};
