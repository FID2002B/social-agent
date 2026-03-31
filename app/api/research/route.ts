import { NextResponse } from "next/server";
import { ollamaChat } from "@/lib/ollama";
import { trimAsteriskMarkdown } from "@/lib/trimAsteriskMarkdown";

export async function POST(req: Request) {
  try {
    const { topic } = (await req.json()) as { topic?: string };
    if (!topic?.trim()) {
      return NextResponse.json({ error: "Enter a topic to research." }, { status: 400 });
    }

    const brief = await ollamaChat([
      {
        role: "system",
        content:
          "You are a research assistant for a social media strategist. Produce a structured brief: key facts (use plain lines starting with - for bullets), common misconceptions, audience angles, 3–5 post ideas with hooks, and cautions (what not to claim without sources). Be concise but deep. No fluff. Do not use markdown asterisks for emphasis or fake bold. Plain sentences only—except you may use ** only in front of a genuine caution or warning (e.g. **Caution:** unsubstantiated health claims).",
      },
      { role: "user", content: `Topic: ${topic.trim()}` },
    ]);

    return NextResponse.json({ brief: trimAsteriskMarkdown(brief) });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
