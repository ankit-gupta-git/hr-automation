/**
 * Server-side Supabase Client (PostgreSQL)
 * Uses service role key on the server for full CRUD across recruitment tables,
 * falling back cleanly when credentials are not configured yet.
 */

import { createClient } from "@supabase/supabase-js";

let cachedClient = null;
let cachedConfigKey = "";

export function getSupabaseConfig() {
  const rawUrl = (
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    ""
  )
    .trim()
    .replace(/^['"]|['"]$/g, "");
  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    ""
  )
    .trim()
    .replace(/^['"]|['"]$/g, "");

  let normalizedUrl = rawUrl;
  try {
    if (rawUrl.startsWith("http")) {
      normalizedUrl = new URL(rawUrl).origin;
    }
  } catch {
    normalizedUrl = rawUrl;
  }

  const validUrl =
    typeof normalizedUrl === "string" &&
    normalizedUrl.startsWith("https://") &&
    !normalizedUrl.includes("your-project");
  const validKey =
    typeof key === "string" &&
    key.length > 20 &&
    !key.includes("your_supabase");

  return {
    configured: Boolean(validUrl && validKey),
    url: normalizedUrl,
    key,
    usingServiceRole: Boolean(
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
        !process.env.SUPABASE_SERVICE_ROLE_KEY.includes("your_supabase")
    ),
  };
}

export function isDatabaseConfigured() {
  return getSupabaseConfig().configured;
}

export function getSupabaseClient() {
  const config = getSupabaseConfig();
  if (!config.configured) return null;

  const configKey = `${config.url}::${config.key}`;
  if (cachedClient && cachedConfigKey === configKey) {
    return cachedClient;
  }

  cachedClient = createClient(config.url, config.key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
  cachedConfigKey = configKey;
  return cachedClient;
}
