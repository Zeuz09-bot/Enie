import fs from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";

const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([^=#]+)=(.*)$/);
    if (m && !process.env[m[1].trim()]) {
      process.env[m[1].trim()] = m[2].trim();
    }
  }
}

const pricingPath = path.resolve(process.cwd(), "src/config/pricing.ts");
const pricingSource = fs.readFileSync(pricingPath, "utf8");
const blockMatch = pricingSource.match(/TEMPORARY_PRICES_NGN[^{]*\{([^}]*)\}/);

if (!blockMatch) {
  console.error("Could not parse TEMPORARY_PRICES_NGN in src/config/pricing.ts");
  process.exit(1);
}

const entries = [...blockMatch[1].matchAll(/"([^"]+)"\s*:\s*(\d+)/g)].map((m) => ({
  slug: m[1],
  price_ngn: Number(m[2]),
}));

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY
);

for (const { slug, price_ngn } of entries) {
  const { error } = await supabase.from("products").update({ price_ngn }).eq("slug", slug);
  if (error) {
    console.error(`Failed to update ${slug}:`, error.message);
    process.exit(1);
  }
  console.log(`Synced ${slug} -> NGN ${price_ngn.toLocaleString("en-NG")}`);
}
