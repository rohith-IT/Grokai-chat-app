const API_URL = "https://api.groq.com/openai/v1/chat/completions";

function getApiKey() {
  return import.meta.env.VITE_GROQ_API_KEY;
}

export async function sendMessage(messages, systemPrompt = "") {
  const key = getApiKey();
  if (!key) throw new Error("NO_API_KEY");

  const msgs = systemPrompt
    ? [{ role: "system", content: systemPrompt }, ...messages]
    : messages;

  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${key}`
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: msgs.map(m => ({ role: m.role, content: m.content }))
    })
  });

  const data = await res.json();
  return data.choices[0].message.content;
}

export async function sendMessageStream(messages, systemPrompt = "", onChunk) {
  const key = getApiKey();
  if (!key || key === "your_api_key_here") throw new Error("NO_API_KEY");

  const msgs = systemPrompt
    ? [{ role: "system", content: systemPrompt }, ...messages]
    : messages;

  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${key}`
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      stream: true,
      messages: msgs.map(m => ({ role: m.role, content: m.content }))
    })
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `HTTP ${res.status}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let fullText = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value, { stream: true });
    const lines = chunk.split("\n").filter(l => l.startsWith("data:"));

    for (const line of lines) {
      const jsonStr = line.replace(/^data:\s*/, "");
      if (jsonStr === "[DONE]") continue;
      try {
        const json = JSON.parse(jsonStr);
        const text = json.choices?.[0]?.delta?.content;
        if (text) {
          fullText += text;
          onChunk(fullText);
        }
      } catch {}
    }
  }

  return fullText;
}