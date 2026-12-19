export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/chat" && request.method === "POST") {
      try {
        const payload = await request.json();
        const messages = [];

        const sysParts =
          payload?.systemInstruction?.parts ||
          payload?.system_instruction?.parts ||
          [];
        const sysText = sysParts
          .map((p) => String(p?.text || ""))
          .filter(Boolean)
          .join("\n");
        if (sysText) {
          messages.push({ role: "system", content: sysText });
        }

        for (const item of payload?.contents || []) {
          const role = item.role === "model" ? "assistant" : "user";
          const text = (item.parts || [])
            .map((p) =>
              p?.text
                ? String(p.text)
                : p?.inlineData
                  ? "[Liitetiedosto ohitettu tekstimallissa]"
                  : ""
            )
            .filter(Boolean)
            .join("\n");
          if (text) {
            messages.push({ role, content: text });
          }
        }

        const cfg = payload?.generationConfig || {};
        const aiInput = { messages };

        if (
          typeof cfg.temperature === "number" &&
          Number.isFinite(cfg.temperature)
        ) {
          aiInput.temperature = Math.min(5, Math.max(0, cfg.temperature));
        }

        if (typeof cfg.topP === "number" && Number.isFinite(cfg.topP)) {
          aiInput.top_p = Math.min(1, Math.max(0.001, cfg.topP));
        }

        if (typeof cfg.topK === "number" && Number.isFinite(cfg.topK)) {
          aiInput.top_k = Math.min(50, Math.max(1, Math.round(cfg.topK)));
        }

        const MODEL_MAX_TOKENS = 24000;
        const promptChars = messages.reduce(
          (sum, m) => sum + m.content.length,
          0
        );
        const estimatedInputTokens = Math.ceil(promptChars / 3) + 256;
        const availableOutput = Math.max(
          512,
          MODEL_MAX_TOKENS - estimatedInputTokens
        );

        if (
          typeof cfg.maxOutputTokens === "number" &&
          Number.isFinite(cfg.maxOutputTokens)
        ) {
          aiInput.max_tokens = Math.min(
            availableOutput,
            Math.max(1, Math.round(cfg.maxOutputTokens))
          );
        } else {
          aiInput.max_tokens = availableOutput;
        }

        const result = await env.AI.run(
          "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
          aiInput
        );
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
