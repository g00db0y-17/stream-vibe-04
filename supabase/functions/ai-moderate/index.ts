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
    const { data: setting } = await supabase.from("platform_settings").select("value").eq("key", "ai_moderation_enabled").single();
    if (setting?.value !== "true") {
      return new Response(JSON.stringify({ flagged: false, disabled: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const { title, description, video_id } = await req.json();

    const prompt = `You are a content moderation AI for a video sharing platform. Analyze the following video metadata for inappropriate content.

VIDEO TITLE: "${title}"
VIDEO DESCRIPTION: "${description || "No description"}"

Check for:
1. Adult/sexual content references
2. Violence or harmful content
3. Spam or suspicious content (excessive links, scam patterns)
4. Hate speech or discrimination
5. Drug/substance promotion
6. Misleading/clickbait titles

Respond with ONLY a JSON object:
{
  "flagged": true/false,
  "reasons": ["reason1", "reason2"],
  "severity": "low" | "medium" | "high",
  "recommendation": "approve" | "review" | "reject"
}`;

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
      return new Response(JSON.stringify({ flagged: false, error: "AI unavailable" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const aiData = await aiResponse.json();
    const content = aiData.choices?.[0]?.message?.content || "{}";
    const match = content.match(/\{[\s\S]*?\}/);
    let result = { flagged: false, reasons: [], severity: "low", recommendation: "approve" };
    if (match) { try { result = JSON.parse(match[0]); } catch { } }

    // If flagged, update video status to under review
    if (result.flagged && video_id && result.recommendation !== "approve") {
      await supabase.from("videos").update({ status: "under_review" }).eq("id", video_id);
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("ai-moderate error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
