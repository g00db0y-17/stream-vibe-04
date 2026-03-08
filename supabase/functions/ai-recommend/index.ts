import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Check if feature enabled
    const { data: setting } = await supabase.from("platform_settings").select("value").eq("key", "ai_recommendations_enabled").single();
    if (setting?.value !== "true") {
      return new Response(JSON.stringify({ recommendations: [], disabled: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const { user_id } = await req.json();

    // Get user's watch history
    const { data: history } = await supabase
      .from("watch_history")
      .select("video_id")
      .eq("user_id", user_id)
      .order("watched_at", { ascending: false })
      .limit(20);

    const watchedIds = (history || []).map((h: any) => h.video_id);

    // Get watched video details for context
    let watchedVideos: any[] = [];
    if (watchedIds.length > 0) {
      const { data } = await supabase.from("videos").select("title, category, description").in("id", watchedIds).limit(10);
      watchedVideos = data || [];
    }

    // Get user's liked videos
    const { data: likes } = await supabase
      .from("video_reactions")
      .select("video_id")
      .eq("user_id", user_id)
      .eq("reaction", "like")
      .limit(10);
    
    const likedIds = (likes || []).map((l: any) => l.video_id);
    let likedVideos: any[] = [];
    if (likedIds.length > 0) {
      const { data } = await supabase.from("videos").select("title, category").in("id", likedIds).limit(5);
      likedVideos = data || [];
    }

    // Get all available videos
    const { data: allVideos } = await supabase
      .from("videos")
      .select("id, title, category, description, views, likes, created_at")
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(50);

    if (!allVideos || allVideos.length === 0) {
      return new Response(JSON.stringify({ recommendations: [] }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Use AI to rank recommendations
    const prompt = `You are a video recommendation engine. Based on the user's watch history and liked videos, rank the available videos by relevance.

USER WATCH HISTORY:
${watchedVideos.map(v => `- "${v.title}" (${v.category})`).join("\n") || "No history"}

USER LIKED VIDEOS:
${likedVideos.map(v => `- "${v.title}" (${v.category})`).join("\n") || "No likes"}

AVAILABLE VIDEOS (to rank):
${allVideos.map(v => `ID:${v.id} | "${v.title}" | ${v.category} | ${v.views} views`).join("\n")}

Return ONLY a JSON array of the top 12 video IDs ranked by recommendation relevance. Format: ["id1","id2",...]
Exclude videos the user already watched: ${watchedIds.join(",")}`;

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash-lite",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3,
      }),
    });

    if (!aiResponse.ok) {
      // Fallback: return trending
      const fallback = allVideos.filter(v => !watchedIds.includes(v.id)).sort((a, b) => b.views - a.views).slice(0, 12).map(v => v.id);
      return new Response(JSON.stringify({ recommendations: fallback }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const aiData = await aiResponse.json();
    const content = aiData.choices?.[0]?.message?.content || "[]";
    
    // Extract JSON array from response
    const match = content.match(/\[[\s\S]*?\]/);
    let recommendedIds: string[] = [];
    if (match) {
      try { recommendedIds = JSON.parse(match[0]); } catch { }
    }

    // Fallback if AI returned nothing useful
    if (recommendedIds.length === 0) {
      recommendedIds = allVideos.filter(v => !watchedIds.includes(v.id)).sort((a, b) => b.views - a.views).slice(0, 12).map(v => v.id);
    }

    return new Response(JSON.stringify({ recommendations: recommendedIds }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("ai-recommend error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
