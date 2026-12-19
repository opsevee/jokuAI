export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/chat" && request.method === "POST") {
      try {
        const payload = await request.json();
        const messages = [];

        const sysParts = payload?.systemInstruction?.parts || payload?.system_instruction?.parts || [];
        const sysText = sysParts.map((p) => p.text || "").filter(Boolean).join("\n");
        if (sysText) {
          messages.push({ role: "system", content: sysText });
        }

        for (const item of payload?.contents || []) {
          const role = item.role === "model" ? "assistant" : "user";
          const text = (item.parts || [])
            .map((p) => (p.text ? p.text : p.inlineData ? "[Liitetiedosto ohitettu tekstimallissa]" : ""))
            .filter(Boolean)
            .join("\n");
          if (text) {
            messages.push({ role, content: text });
          }
        }

        const cfg = payload?.generationConfig || {};
        const aiInput = { messages };
        if (typeof cfg.temperature === "number") aiInput.temperature = cfg.temperature;
        if (typeof cfg.topP === "number") aiInput.top_p = cfg.topP;
        if (typeof cfg.topK === "number") aiInput.top_k = cfg.topK;
        if (typeof cfg.maxOutputTokens === "number") aiInput.max_tokens = cfg.maxOutputTokens;

        const result = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", aiInput);
        const replyText =
          typeof result?.response === "string"
            ? result.response
            : result?.choices?.[0]?.message?.content || "";

        return new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  role: "model",
                  parts: [{ text: replyText }],
                },
              },
            ],
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          }
        );
      } catch (err) {
        return new Response(
          JSON.stringify({
            error: { message: err?.message || "Workers AI -virhe" },
          }),
          {
            status: 500,
            headers: { "Content-Type": "application/json" },
          }
        );
      }
    }

    return env.ASSETS.fetch(request);
  },
};
