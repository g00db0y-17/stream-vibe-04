import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

// Hook to check if an AI feature is enabled
export const useAIFeatureEnabled = (featureKey: string) => {
  const [enabled, setEnabled] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const check = async () => {
      const { data } = await supabase
        .from("platform_settings")
        .select("value")
        .eq("key", featureKey)
        .maybeSingle();
      setEnabled(data?.value === "true");
      setLoading(false);
    };
    check();
  }, [featureKey]);

  return { enabled, loading };
};

// Hook for AI recommendations
export const useAIRecommendations = (userId: string | undefined) => {
  const [recommendedIds, setRecommendedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const { enabled } = useAIFeatureEnabled("ai_recommendations_enabled");

  useEffect(() => {
    if (!userId || !enabled) return;
    setLoading(true);

    const fetchRecs = async () => {
      try {
        const { data, error } = await supabase.functions.invoke("ai-recommend", {
          body: { user_id: userId },
        });
        if (!error && data?.recommendations) {
          setRecommendedIds(data.recommendations);
        }
      } catch { }
      setLoading(false);
    };
    fetchRecs();
  }, [userId, enabled]);

  return { recommendedIds, loading, enabled };
};

// Hook for AI smart search
export const useAISearch = () => {
  const [searching, setSearching] = useState(false);
  const { enabled } = useAIFeatureEnabled("ai_smart_search_enabled");

  const search = useCallback(async (query: string): Promise<string[]> => {
    if (!enabled || !query.trim()) return [];
    setSearching(true);
    try {
      const { data, error } = await supabase.functions.invoke("ai-search", {
        body: { query },
      });
      if (!error && data?.results) return data.results;
    } catch { }
    setSearching(false);
    return [];
  }, [enabled]);

  return { search, searching, enabled };
};

// Hook for AI content moderation
export const useAIModeration = () => {
  const { enabled } = useAIFeatureEnabled("ai_moderation_enabled");

  const moderate = useCallback(async (title: string, description: string, videoId?: string) => {
    if (!enabled) return { flagged: false, reasons: [], severity: "low", recommendation: "approve" };
    try {
      const { data, error } = await supabase.functions.invoke("ai-moderate", {
        body: { title, description, video_id: videoId },
      });
      if (!error && data) return data;
    } catch { }
    return { flagged: false, reasons: [], severity: "low", recommendation: "approve" };
  }, [enabled]);

  return { moderate, enabled };
};

// Hook for AI subtitles
export const useAISubtitles = () => {
  const [generating, setGenerating] = useState(false);
  const { enabled } = useAIFeatureEnabled("ai_subtitles_enabled");

  const generateSubtitles = useCallback(async (videoId: string, videoUrl: string, language?: string) => {
    if (!enabled) return null;
    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("ai-subtitles", {
        body: { video_id: videoId, video_url: videoUrl, language },
      });
      setGenerating(false);
      if (!error && data?.subtitles) return data.subtitles as string;
    } catch { }
    setGenerating(false);
    return null;
  }, [enabled]);

  return { generateSubtitles, generating, enabled };
};

// Hook for AI thumbnail suggestions
export const useAIThumbnail = () => {
  const [generating, setGenerating] = useState(false);
  const { enabled } = useAIFeatureEnabled("ai_thumbnails_enabled");

  const generateSuggestions = useCallback(async (title: string, description: string, category: string) => {
    if (!enabled) return [];
    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("ai-thumbnail", {
        body: { title, description, category },
      });
      setGenerating(false);
      if (!error && data?.suggestions) return data.suggestions;
    } catch { }
    setGenerating(false);
    return [];
  }, [enabled]);

  return { generateSuggestions, generating, enabled };
};
