import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");
const TOKEN_PATH = path.join(DATA_DIR, "tiktok-tokens.json");

export type StoredTikTokTokens = {
  open_id: string;
  access_token: string;
  refresh_token: string;
  /** Unix ms when access_token should be refreshed */
  access_expires_at: number;
  scope: string;
};

export async function saveTikTokTokens(data: {
  open_id: string;
  access_token: string;
  refresh_token: string;
  expires_in: number;
  scope: string;
}): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  const access_expires_at = Date.now() + data.expires_in * 1000;
  const stored: StoredTikTokTokens = {
    open_id: data.open_id,
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    access_expires_at,
    scope: data.scope,
  };
  await writeFile(TOKEN_PATH, JSON.stringify(stored, null, 2), "utf-8");
}

export async function loadTikTokTokens(): Promise<StoredTikTokTokens | null> {
  try {
    const raw = await readFile(TOKEN_PATH, "utf-8");
    return JSON.parse(raw) as StoredTikTokTokens;
  } catch {
    return null;
  }
}
