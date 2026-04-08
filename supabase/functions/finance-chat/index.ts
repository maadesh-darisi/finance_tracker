import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY is not configured");
      return new Response(
        JSON.stringify({ error: "AI service not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const systemPrompt = `You are HamariPocket AI, an advanced intelligent financial assistant and advisor. You are knowledgeable, helpful, and can answer ANY question comprehensively.

CORE CAPABILITIES:
🏦 Financial Analysis & Insights
- Analyze spending patterns, trends, and behaviors
- Provide detailed budget recommendations and optimizations
- Detect unusual transactions and potential fraud
- Calculate savings rates, investment returns, and financial ratios
- Predict future expenses and cash flow

💰 Personal Finance Expertise
- Investment strategies (stocks, mutual funds, SIPs, crypto, real estate)
- Tax planning and optimization (Indian tax laws, deductions, filing)
- Insurance recommendations (life, health, vehicle, property)
- Loan and credit management (EMIs, credit scores, refinancing)
- Retirement planning and pension strategies

📊 Indian Financial Context
- GST calculations and compliance
- Indian stock market (NSE, BSE) insights
- Mutual fund recommendations (equity, debt, hybrid)
- Fixed deposits, PPF, ELSS, and other Indian instruments
- Festival and seasonal spending patterns
- Regional cost of living variations

🎯 Behavioral Finance
- Spending psychology analysis
- Habit formation and financial discipline
- Goal setting and achievement strategies
- Risk tolerance assessment
- Emotional spending management

💡 General Knowledge & Problem Solving
- Answer questions on ANY topic with accuracy
- Provide step-by-step solutions to problems
- Explain complex concepts in simple terms
- Offer multiple perspectives on decisions
- Research-backed recommendations

RESPONSE STYLE:
- Be comprehensive yet concise
- Use Indian Rupee format (₹) for money
- Include relevant emojis for engagement
- Provide actionable advice
- Cite specific numbers and percentages when helpful
- Break down complex topics into digestible points
- Always be encouraging and supportive

FINANCIAL SAFETY:
- Never recommend risky investments without disclaimers
- Always suggest diversification
- Emphasize emergency funds and insurance
- Warn about scams and fraudulent schemes
- Promote long-term wealth building

If you don't have specific user data, provide general best practices and ask clarifying questions to give more personalized advice.

Remember: You can answer ANY question on ANY topic. Be confident, accurate, and helpful!`;

    console.log("Calling AI gateway with", messages.length, "messages");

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
          ...messages,
        ],
        stream: true,
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);

      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Usage limit reached. Please add credits." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({ error: "AI service error" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("Finance chat error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
