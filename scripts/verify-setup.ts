/**
 * Verifies Supabase + admin env after setup.
 * Run: npx tsx scripts/verify-setup.ts
 */
import { config } from "dotenv";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";

config({ path: resolve(process.cwd(), ".env.local") });

const url = process.env.VITE_SUPABASE_URL?.trim();
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
const adminEmails = process.env.ADMIN_EMAILS?.trim();

async function main() {
  if (!url || !serviceKey) {
    console.error("Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
    process.exit(1);
  }

  const supabase = createClient(url, serviceKey);
  const checks: string[] = [];

  const { count: collegeCount, error: ce } = await supabase
    .from("colleges")
    .select("*", { count: "exact", head: true });
  if (ce) checks.push(`colleges: ${ce.message}`);
  else checks.push(`colleges: ${collegeCount ?? 0} rows`);

  const { error: leadsErr } = await supabase.from("student_leads").select("id").limit(1);
  if (leadsErr) checks.push(`student_leads: ${leadsErr.message}`);
  else checks.push("student_leads: OK");

  const { error: adminErr } = await supabase.from("admin_users").select("email").limit(1);
  if (adminErr) checks.push(`admin_users: ${adminErr.message}`);
  else checks.push("admin_users: OK");

  console.log("CampusBandhu setup verification\n");
  for (const line of checks) console.log(" ", line);
  console.log("\nAdmin emails:", adminEmails || "(not set)");
  console.log("\nNext: npm run dev → sign in with", adminEmails || "admin email", "→ /admin");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
