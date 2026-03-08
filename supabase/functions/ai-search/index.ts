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
    const { data: setting } = await supabase.from("platform_settings").select("value").eq("key", "ai_smart_search_enabled").single();
    if (setting?.value !== "true") {
      return new Response(JSON.stringify({ results: [], disabled: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const { query } = await req.json();
    if (!query?.trim()) {
      return new Response(JSON.stringify({ results: [] }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Get all published videos
    const { data: allVideos } = await supabase
      .from("videos")
      .select("id, title, category, description, views, likes")
      .eq("status", "published")
      .limit(200);

    if (!allVideos || allVideos.length === 0) {
      return new Response(JSON.stringify({ results: [] }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const prompt = `You are a semantic video search engine. Given the user's search query, find the most relevant videos from the list.

USER QUERY: "${query}"

AVAILABLE VIDEOS:
${allVideos.map(v => `ID:${v.id} | "${v.title}" | ${v.category} | ${v.description?.slice(0, 100) || "No description"}`).join("\n")}

Understand the user's INTENT. For example:
- "how to cook pasta" should match cooking tutorials
- "funny cat" should match entertainment/pet videos
- "learn python" should match programming education

Return ONLY a JSON array of the most relevant video IDs, max 20, ordered by relevance. Format: ["id1","id2",...]
If nothing matches, return an empty array [].`;

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash-lite",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.1,
      }),
    });

    if (!aiResponse.ok) {
      // Fallback to basic text search
      const q = query.toLowerCase();
      const results = allVideos
        .filter(v => v.title.toLowerCase().includes(q) || v.description?.toLowerCase().includes(q) || v.category.toLowerCase().includes(q))
        .map(v => v.id);
      return new Response(JSON.stringify({ results, fallback: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const aiData = await aiResponse.json();
    const content = aiData.choices?.[0]?.message?.content || "[]";
    const match = content.match(/\[[\s\S]*?\]/);
    let resultIds: string[] = [];
    if (match) { try { resultIds = JSON.parse(match[0]); } catch { } }

    return new Response(JSON.stringify({ results: resultIds }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("ai-search error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
