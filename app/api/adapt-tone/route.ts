import { NextResponse } from "next/server";
import { ollamaChat } from "@/lib/ollama";
import { trimAsteriskMarkdown } from "@/lib/trimAsteriskMarkdown";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      lastPost?: string;
      engagementPercent?: number;
      reaction?: string;
      currentTone?: string;
    };
    const lastPost = body.lastPost?.trim();
    if (!lastPost) {
      return NextResponse.json({ error: "Paste your last post (or a sample) to analyze." }, { status: 400 });
    }

    const engagement =
      typeof body.engagementPercent === "number" && !Number.isNaN(body.engagementPercent)
        ? `${body.engagementPercent}%`
        : "not provided";
    const reaction = body.reaction?.trim() || "mixed";
    const currentTone = body.currentTone?.trim() || "unspecified";

    const analysis = await ollamaChat([
      {
        role: "system",
        content:
          "You are a social growth analyst. Given a post and rough performance signals, explain in 2 short paragraphs what likely worked or didn't, then recommend a concrete tone shift (1 sentence). Finally rewrite the post in that new tone. Format exactly:\n\n## Analysis\n...\n\n## Recommended tone\n...\n\n## Rewritten post\n...\n\nUse plain text in each section—no * or ** except a true **Caution:** or **Warning:** if needed. Use - for bullets if you must list items.",
      },
      {
        role: "user",
        content: `Current tone label: ${currentTone}\nReported engagement (rough): ${engagement}\nAudience reaction vibe: ${reaction}\n\nPost:\n${lastPost}`,
      },
    ]);

    return NextResponse.json({ analysis: trimAsteriskMarkdown(analysis) });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
