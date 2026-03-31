const DEFAULT_BASE = "http://127.0.0.1:11434";
const DEFAULT_MODEL = "llama3.2";

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export function ollamaConfig() {
  const base = process.env.OLLAMA_HOST?.replace(/\/$/, "") ?? DEFAULT_BASE;
  const model = process.env.OLLAMA_MODEL ?? DEFAULT_MODEL;
  return { base, model };
}

export async function ollamaChat(messages: ChatMessage[]): Promise<string> {
  const { base, model } = ollamaConfig();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 180_000);

  try {
    const res = await fetch(`${base}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model, messages, stream: false }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || `Ollama returned ${res.status}`);
    }

    const data = (await res.json()) as { message?: { content?: string } };
    const content = data.message?.content?.trim();
    if (!content) throw new Error("Empty response from Ollama.");
    return content;
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (msg.includes("abort") || msg.includes("AbortError")) {
      throw new Error("Ollama took too long. Try a smaller model or shorter prompt.");
    }
    if (msg.includes("fetch failed") || msg.includes("ECONNREFUSED")) {
      throw new Error(
        "Cannot reach Ollama. Open the Ollama app and run a model (e.g. ollama pull llama3.2), then try again."
      );
    }
    throw new Error(msg);
  } finally {
    clearTimeout(timeout);
  }
}
