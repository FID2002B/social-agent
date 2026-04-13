import { randomBytes } from "crypto";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

import { tiktokAuthorizeUrl, tiktokOAuthEnv } from "@/lib/tiktok-oauth";

const STATE_COOKIE = "tiktok_oauth_state";

export async function GET(request: NextRequest) {
  const { clientKey, redirectUri, scopes } = tiktokOAuthEnv();
  const origin = request.nextUrl.origin;

  if (!clientKey || !redirectUri) {
    const msg = encodeURIComponent(
      "Add TIKTOK_CLIENT_KEY and TIKTOK_REDIRECT_URI to .env.local (see .env.example).",
    );
    return NextResponse.redirect(new URL(`/?tiktok_error=${msg}`, origin));
  }

  const state = randomBytes(24).toString("hex");
  const cookieStore = await cookies();
  cookieStore.set(STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });

  const url = tiktokAuthorizeUrl({
    clientKey,
    redirectUri,
    scopes,
    state,
  });

  return NextResponse.redirect(url);
}
