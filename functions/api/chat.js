export async function onRequestPost(context) {
  const corsHeaders = {
    "Content-Type": "application/json; charset=utf-8"
  };

  try {
    const apiKey = context.env.GEMINI_API_KEY;
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "GEMINI_API_KEY puuttuu Cloudflare Pages -ympäristömuuttujista." }),
        { status: 500, headers: corsHeaders }
      );
    }

    const body = await context.request.json().catch(() => null);
    if (!body || !Array.isArray(body.messages) || body.messages.length === 0) {
      return new Response(
        JSON.stringify({ error: "Virheellinen pyyntö: messages puuttuu." }),
        { status: 400, headers: corsHeaders }
      );
    }

    const model = context.env.GEMINI_MODEL || "gemini-2.5-flash";
    const systemInstructionText =
      typeof body.systemInstruction === "string" && body.systemInstruction.trim()
        ? body.systemInstruction.trim()
        : "Nimesi on jokuAI. Vastaat selkeästi ja ystävällisesti.";

    const rawTemp = Number(body.temperature);
    const temperature = Number.isFinite(rawTemp) ? Math.min(2, Math.max(0, rawTemp)) : 0.8;

    const contents = body.messages
      .filter((m) => m && typeof m.text === "string" && m.text.trim())
      .map((m) => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: m.text }]
      }));

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const geminiRes = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstructionText }] },
        generationConfig: { temperature },
        contents
      })
    });

    const data = await geminiRes.json().catch(() => ({}));
    if (!geminiRes.ok) {
      return new Response(
        JSON.stringify({ error: data?.error?.message || `Gemini API virhe (${geminiRes.status})` }),
        { status: geminiRes.status, headers: corsHeaders }
      );
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "(Tyhjä vastaus)";

    return new Response(JSON.stringify({ reply }), { status: 200, headers: corsHeaders });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err?.message || "Palvelinvirhe" }),
      { status: 500, headers: corsHeaders }
    );
  }
}
