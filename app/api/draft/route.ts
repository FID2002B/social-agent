import { NextResponse } from "next/server";
import { ollamaChat } from "@/lib/ollama";
import { trimAsteriskMarkdown } from "@/lib/trimAsteriskMarkdown";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      brief?: string;
      platform?: string;
      tone?: string;
      extra?: string;
    };
    const brief = body.brief?.trim();
    if (!brief) {
      return NextResponse.json({ error: "Add a brief or notes to write from." }, { status: 400 });
    }

    const platform = body.platform?.trim() || "social";
    const tone = body.tone?.trim() || "clear and friendly";
    const extra = body.extra?.trim();

    const draft = await ollamaChat([
      {
        role: "system",
        content: `You write ${platform} posts. Voice: ${tone}. Use line breaks for readability. One strong hook, short paragraphs, optional 3–5 hashtags only if they fit the platform. No meta-commentary—output only the post text. Do not use * or ** for bold or bullets; plain text only. Exception: a single **Caution:** or **Warning:** line only if ethically necessary.`,
      },
      {
        role: "user",
        content: `Brief / notes:\n${brief}${extra ? `\n\nExtra direction:\n${extra}` : ""}`,
      },
    ]);

    return NextResponse.json({ draft: trimAsteriskMarkdown(draft) });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
