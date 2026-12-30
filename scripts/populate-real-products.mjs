import fs from "fs";
import path from "path";
import sharp from "sharp";
import { createClient } from "@supabase/supabase-js";

// Clean unused intermediate hero cutout
const unusedHero = path.resolve(process.cwd(), "public/images/hero/hero-female-white-tee.webp");
if (fs.existsSync(unusedHero)) fs.unlinkSync(unusedHero);

// Load .env.local
const envPath = path.resolve(process.cwd(), ".env.local");
for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
  const m = line.match(/^([^=#]+)=(.*)$/);
  if (m && !process.env[m[1].trim()]) process.env[m[1].trim()] = m[2].trim();
}

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY
);

const BUCKET = "product-images";

async function uploadWebpCopy(localRelPath, storagePath, maxWidth = 1200) {
  const abs = path.resolve(process.cwd(), localRelPath);
  // Read copy into memory; original file is never modified
  const buffer = await sharp(fs.readFileSync(abs))
    .resize({ width: maxWidth, withoutEnlargement: true })
    .webp({ quality: 88 })
    .toBuffer();

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(storagePath, buffer, { contentType: "image/webp", upsert: true });

  if (error) throw new Error(`Upload failed for ${storagePath}: ${error.message}`);
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);
  return data.publicUrl;
}

// 1. Delete ALL dummy/placeholder/test products (cascade deletes their variants/images)
const { data: oldProducts } = await supabase.from("products").select("id, name, slug");
for (const p of oldProducts ?? []) {
  if (p.slug !== "enie-beyond-ordinary-tee" && p.slug !== "enie-beyond-ordinary-ribbed-tank") {
    const { error } = await supabase.from("products").delete().eq("id", p.id);
    if (error) throw new Error(`Failed deleting product ${p.slug}: ${error.message}`);
    console.log(`Removed dummy product: ${p.name} (${p.slug})`);
  }
}

// 2. Delete empty dummy categories
const dummyCatSlugs = ["hoodies", "shirts", "womens-tops", "dresses", "trousers-jeans"];
for (const slug of dummyCatSlugs) {
  const { error } = await supabase.from("categories").delete().eq("slug", slug);
  if (error) throw new Error(`Failed deleting category ${slug}: ${error.message}`);
  console.log(`Removed dummy category: ${slug}`);
}

// 3. Upload category images and upsert the 2 real categories
const teeCatImg = await uploadWebpCopy("Products/IMG-20261229-WA0001.jpg", "categories/t-shirts.webp", 900);
const tankCatImg = await uploadWebpCopy("Products/IMG-20261229-WA0007.jpg", "categories/tank-tops.webp", 900);

const { data: teeCat, error: teeCatErr } = await supabase
  .from("categories")
  .upsert(
    {
      name: "T-Shirts",
      slug: "t-shirts",
      gender: "unisex",
      image_url: teeCatImg,
      icon_name: "shirt",
      sort_order: 1,
      is_active: true,
    },
    { onConflict: "slug" }
  )
  .select("id")
  .single();
if (teeCatErr) throw teeCatErr;

const { data: tankCat, error: tankCatErr } = await supabase
  .from("categories")
  .upsert(
    {
      name: "Tank Tops",
      slug: "tank-tops",
      gender: "unisex",
      image_url: tankCatImg,
      icon_name: "sparkles",
      sort_order: 2,
      is_active: true,
    },
    { onConflict: "slug" }
  )
  .select("id")
  .single();
if (tankCatErr) throw tankCatErr;

console.log("Upserted categories: T-Shirts, Tank Tops");

// 4. Upsert Product 1: ENIÈ Beyond Ordinary T-Shirt
const teeSpec = {
  name: "ENIÈ Beyond Ordinary T-Shirt",
  slug: "enie-beyond-ordinary-tee",
  description:
    "Short-sleeve crew-neck tee featuring the ENIÈ Beyond Ordinary front graphic, rear four-point star emblem, and sewn bottom hem patch.",
  gender: "unisex",
  category_id: teeCat.id,
  price_ngn: 25000,
  compare_at_price_ngn: null,
  badge: "new",
  status: "active",
};

const { data: teeProduct, error: teeErr } = await supabase
  .from("products")
  .upsert(teeSpec, { onConflict: "slug" })
  .select("id")
  .single();
if (teeErr) throw teeErr;

// Reset images & variants for clean re-run
await supabase.from("product_images").delete().eq("product_id", teeProduct.id);
await supabase.from("product_variants").delete().eq("product_id", teeProduct.id);

const teeImages = [
  { file: "Products/IMG-20261229-WA0000.jpg", name: "tee-01-black-male-front.webp", alt: "ENIÈ Beyond Ordinary T-Shirt in Black worn by male model, front view" },
  { file: "Products/IMG-20261229-WA0003.jpg", name: "tee-02-white-female-front.webp", alt: "ENIÈ Beyond Ordinary T-Shirt in White worn by female model, front view" },
  { file: "Products/IMG-20261229-WA0001.jpg", name: "tee-03-black-female-front.webp", alt: "ENIÈ Beyond Ordinary T-Shirt in Black worn by female model, front view" },
  { file: "Products/IMG-20261229-WA0002.jpg", name: "tee-04-black-male-back.webp", alt: "ENIÈ Beyond Ordinary T-Shirt in Black worn by male model, back view with star emblem and hem patch" },
  { file: "Products/IMG-20261229-WA0004.jpg", name: "tee-05-white-female-front-back.webp", alt: "ENIÈ Beyond Ordinary T-Shirt in White worn by female model, front and back views" },
];

for (let i = 0; i < teeImages.length; i++) {
  const url = await uploadWebpCopy(teeImages[i].file, `enie-beyond-ordinary-tee/${teeImages[i].name}`);
  const { error } = await supabase.from("product_images").insert({
    product_id: teeProduct.id,
    url,
    alt_text: teeImages[i].alt,
    sort_order: i,
  });
  if (error) throw error;
}

await supabase.from("product_variants").insert([
  {
    product_id: teeProduct.id,
    size: "M",
    color_name: "Obsidian Black",
    color_hex: "#0B0B0B",
    sku: "ENIE-TEE-BLK-M",
    stock_qty: 10,
    is_active: true,
  },
  {
    product_id: teeProduct.id,
    size: "M",
    color_name: "Pure White",
    color_hex: "#FFFFFF",
    sku: "ENIE-TEE-WHT-M",
    stock_qty: 10,
    is_active: true,
  },
]);

console.log("Populated ENIÈ Beyond Ordinary T-Shirt (5 images, 2 color variants)");

// 5. Upsert Product 2: ENIÈ Beyond Ordinary Ribbed Tank Top
const tankSpec = {
  name: "ENIÈ Beyond Ordinary Ribbed Tank Top",
  slug: "enie-beyond-ordinary-ribbed-tank",
  description:
    "Sleeveless ribbed tank top with contrast green neckline and armhole trim, ENIÈ Beyond Ordinary front graphic, rear star emblem, and sewn bottom hem patch.",
  gender: "unisex",
  category_id: tankCat.id,
  price_ngn: 18000,
  compare_at_price_ngn: null,
  badge: "new",
  status: "active",
};

const { data: tankProduct, error: tankErr } = await supabase
  .from("products")
  .upsert(tankSpec, { onConflict: "slug" })
  .select("id")
  .single();
if (tankErr) throw tankErr;

await supabase.from("product_images").delete().eq("product_id", tankProduct.id);
await supabase.from("product_variants").delete().eq("product_id", tankProduct.id);

const tankImages = [
  { file: "Products/IMG-20261229-WA0007.jpg", name: "tank-01-male-front.webp", alt: "ENIÈ Beyond Ordinary Ribbed Tank Top worn by male model, front view" },
  { file: "Products/IMG-20261229-WA0005.jpg", name: "tank-02-female-front.webp", alt: "ENIÈ Beyond Ordinary Ribbed Tank Top worn by female model, front view" },
  { file: "Products/IMG-20261229-WA0006.jpg", name: "tank-03-female-front-back.webp", alt: "ENIÈ Beyond Ordinary Ribbed Tank Top worn by female model, front and back views" },
];

for (let i = 0; i < tankImages.length; i++) {
  const url = await uploadWebpCopy(tankImages[i].file, `enie-beyond-ordinary-ribbed-tank/${tankImages[i].name}`);
  const { error } = await supabase.from("product_images").insert({
    product_id: tankProduct.id,
    url,
    alt_text: tankImages[i].alt,
    sort_order: i,
  });
  if (error) throw error;
}

await supabase.from("product_variants").insert([
  {
    product_id: tankProduct.id,
    size: "M",
    color_name: "Black / Green Trim",
    color_hex: "#0E6B47",
    sku: "ENIE-TANK-BLKGRN-M",
    stock_qty: 10,
    is_active: true,
  },
]);

console.log("Populated ENIÈ Beyond Ordinary Ribbed Tank Top (3 images, 1 color variant)");
