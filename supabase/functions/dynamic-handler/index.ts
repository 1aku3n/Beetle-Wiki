import { createClient } from "npm:@supabase/supabase-js@2";

const db = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false, autoRefreshToken: false } }
);

const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "https://1aku3n.github.io",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};

function reply(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers });
  }

  if (req.method !== "POST") {
    return reply({ error: "Method not allowed" }, 405);
  }

  try {
    const token = req.headers.get("Authorization")?.match(/^Bearer (.+)$/i)?.[1];

    if (!token) {
      return reply({ error: "Unauthorized" }, 401);
    }

    const { data, error } = await db.auth.getUser(token);

    if (error || !data.user) {
      return reply({ error: "Unauthorized" }, 401);
    }

    const { data: account, error: accountError } = await db
      .from("accounts")
      .select("role")
      .eq("id", data.user.id)
      .single();

    if (accountError || !account ||
        !["admin", "manager"].includes(account.role)) {
      return reply({ error: "Forbidden" }, 403);
    }

    return reply({
      service: "BEETLE WIKI",
      version: "0.7",
      status: "authorized",
      role: account.role
    });

  } catch {
    return reply({ error: "Server error" }, 500);
  }
});
