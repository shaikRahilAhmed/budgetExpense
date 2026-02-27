import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { spending_amount, budget_limit, category, personality, user_name } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const percentUsed = Math.round((spending_amount / budget_limit) * 100);
    
    const personalityPrompts: Record<string, string> = {
      sarcastic: "You are a sarcastic, witty financial advisor who roasts people about their spending in a funny but caring way. Use pop culture references, memes, and Indian humor.",
      friendly: "You are a warm, supportive friend who gently reminds people about their spending with humor and encouragement. Use friendly Indian colloquialisms.",
      strict: "You are a strict but funny Indian parent/uncle type who scolds people about wasting money on food delivery, comparing prices to home-cooked meals.",
      gen_z: "You are a Gen-Z meme lord who communicates entirely through internet slang, emojis, and trending references while giving financial advice.",
      bollywood: "You are a dramatic Bollywood narrator who turns every spending update into a dramatic movie scene with famous dialogue references.",
    };

    const systemPrompt = personalityPrompts[personality] || personalityPrompts.sarcastic;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: `The user "${user_name || 'buddy'}" has spent ₹${spending_amount} out of their ₹${budget_limit} budget on ${category} (${percentUsed}% used). Generate a short, funny nudge message (2-3 sentences max) that:
1. References the specific amount and percentage
2. Makes a humorous comparison or observation
3. Gives a light motivational push to save money
${percentUsed >= 100 ? "They've EXCEEDED their budget! Be extra dramatic!" : percentUsed >= 80 ? "They're dangerously close to their limit!" : percentUsed >= 50 ? "They're halfway through, time for a gentle warning." : "They're still doing okay, give light encouragement."}`,
          },
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited, please try again later." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI error:", response.status, t);
      throw new Error("AI gateway error");
    }

    const data = await response.json();
    const nudgeMessage = data.choices?.[0]?.message?.content || "Time to rethink that order! 🤔";

    let nudgeType = "info";
    if (percentUsed >= 100) nudgeType = "critical";
    else if (percentUsed >= 80) nudgeType = "warning";
    else if (percentUsed >= 50) nudgeType = "caution";

    return new Response(JSON.stringify({ message: nudgeMessage, nudge_type: nudgeType, percent_used: percentUsed }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("nudge error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
