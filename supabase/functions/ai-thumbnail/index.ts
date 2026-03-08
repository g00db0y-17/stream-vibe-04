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
    const { data: setting } = await supabase.from("platform_settings").select("value").eq("key", "ai_thumbnails_enabled").single();
    if (setting?.value !== "true") {
      return new Response(JSON.stringify({ suggestions: [], disabled: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const { title, description, category } = await req.json();

    // Generate thumbnail suggestions using AI
    const prompt = `You are a YouTube thumbnail design expert. Based on the video information, suggest 3 thumbnail design concepts.

VIDEO TITLE: "${title}"
VIDEO DESCRIPTION: "${description || "No description"}"
VIDEO CATEGORY: "${category || "General"}"

For each suggestion, provide:
1. A descriptive prompt for image generation (detailed visual description)
2. A short label (3-5 words)
3. Color scheme suggestion

Return ONLY a JSON array:
[
  {"label": "Bold & Dramatic", "prompt": "detailed image generation prompt...", "colors": "red, black, white"},
  {"label": "Clean & Minimal", "prompt": "detailed image generation prompt...", "colors": "blue, white"},
  {"label": "Eye-catching Pop", "prompt": "detailed image generation prompt...", "colors": "yellow, purple"}
]`;

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash-lite",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
      }),
    });

    if (!aiResponse.ok) {
      if (aiResponse.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited" }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      throw new Error("AI generation failed");
    }

    const aiData = await aiResponse.json();
    const content = aiData.choices?.[0]?.message?.content || "[]";
    const match = content.match(/\[[\s\S]*?\]/);
    let suggestions: any[] = [];
    if (match) { try { suggestions = JSON.parse(match[0]); } catch { } }

    return new Response(JSON.stringify({ suggestions }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("ai-thumbnail error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
