// Thin LLM client — same /api/chat shape as mira's client, so anything that
// speaks the Ollama chat API works. Point ADAM_LLM_BASE_URL at a hosted
// endpoint in production; defaults to local Ollama for dev.

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ChatOptions {
  temperature?: number;
  maxTokens?: number;
  model?: string;
}

export interface ChatResult {
  text: string;
  model: string;
}

const DEFAULT_BASE = "http://localhost:11434";

export async function chat(messages: ChatMessage[], opts: ChatOptions = {}): Promise<ChatResult> {
  const baseUrl = process.env.ADAM_LLM_BASE_URL ?? process.env.LLM_BASE_URL ?? DEFAULT_BASE;
  const model = opts.model ?? process.env.ADAM_LLM_MODEL ?? process.env.LLM_MODEL ?? "llama3.1:8b";

  const res = await fetch(`${baseUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      messages,
      stream: false,
      options: {
        temperature: opts.temperature ?? 0.4,
        num_predict: opts.maxTokens ?? 400,
      },
    }),
    signal: AbortSignal.timeout(60_000),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`LLM ${res.status} ${res.statusText}: ${body.slice(0, 300)}`);
  }

  const json = (await res.json()) as {
    message?: { content?: string };
    model?: string;
  };

  const text = json.message?.content?.trim() ?? "";
  return { text, model: json.model ?? model };
}
