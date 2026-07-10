/**
 * Inserts sample colleges + scholarships into Supabase (small subset for local dev).
 *
 * Requires in .env.local:
 *   VITE_SUPABASE_URL (or SUPABASE_URL)
 *   SUPABASE_SERVICE_ROLE_KEY — Dashboard → Settings → API (secret; never VITE_)
 */
import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DEMO_COLLEGES } from "./demo-seed-data";
import { scholarships as demoScholarships } from "../src/data/extras";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
config({ path: path.join(root, ".env.local") });
config({ path: path.join(root, ".env") });

async function main() {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "").trim();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  if (!url) {
    console.error("Missing VITE_SUPABASE_URL (or SUPABASE_URL) in .env.local");
    process.exit(1);
  }
  if (!serviceKey) {
    console.error(
      "Missing SUPABASE_SERVICE_ROLE_KEY in .env.local.\n" +
        "Copy the service_role key from Supabase → Project Settings → API, then run: npm run seed:demo\n" +
        "Or run the SQL in supabase/seed_demo_data.sql in the SQL Editor (no service key needed).",
    );
    process.exit(1);
  }

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { error: cErr } = await supabase.from("colleges").upsert(
    DEMO_COLLEGES.map((c) => ({ id: c.id, payload: c, updated_at: new Date().toISOString() })),
    { onConflict: "id" },
  );
  if (cErr) {
    console.error("colleges upsert:", cErr.message, cErr);
    process.exit(1);
  }
  console.log(`Upserted ${DEMO_COLLEGES.length} demo colleges.`);

  const { error: sErr } = await supabase.from("scholarships").upsert(
    demoScholarships.map((s) => ({ id: s.id, payload: s, updated_at: new Date().toISOString() })),
    { onConflict: "id" },
  );
  if (sErr) {
    console.error("scholarships upsert:", sErr.message, sErr);
    process.exit(1);
  }
  console.log(`Upserted ${demoScholarships.length} demo scholarships.`);
  console.log("Refresh the website.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
