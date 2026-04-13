import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

import { exchangeAuthorizationCode } from "@/lib/tiktok-oauth";

const STATE_COOKIE = "tiktok_oauth_state";

export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const sp = request.nextUrl.searchParams;
  const code = sp.get("code");
  const state = sp.get("state");
  const oauthError = sp.get("error");
  const oauthDesc = sp.get("error_description");

  if (oauthError) {
    const msg = encodeURIComponent(oauthDesc || oauthError);
    return NextResponse.redirect(new URL(`/?tiktok_error=${msg}`, origin));
  }

  const cookieStore = await cookies();
  const expected = cookieStore.get(STATE_COOKIE)?.value;
  cookieStore.delete(STATE_COOKIE);

  if (!code || !state || !expected || state !== expected) {
    const msg = encodeURIComponent("OAuth state did not match. Try connecting again.");
    return NextResponse.redirect(new URL(`/?tiktok_error=${msg}`, origin));
  }

  try {
    await exchangeAuthorizationCode(code);
  } catch (e) {
    const text = e instanceof Error ? e.message : "Token exchange failed";
    const msg = encodeURIComponent(text);
    return NextResponse.redirect(new URL(`/?tiktok_error=${msg}`, origin));
  }

  return NextResponse.redirect(new URL("/?tiktok_connected=1", origin));
}
