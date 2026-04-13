import { NextResponse } from "next/server";

import { loadTikTokTokens } from "@/lib/tiktok-tokens";

/** Whether this server has stored TikTok tokens (no secrets returned). */
export async function GET() {
  const t = await loadTikTokTokens();
  const connected = Boolean(t?.refresh_token && t?.open_id);
  return NextResponse.json({
    connected,
    open_id: connected ? t!.open_id : null,
    scopes: connected ? t!.scope : null,
  });
}
