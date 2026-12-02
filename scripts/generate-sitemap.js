import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DESTINATION_HUBS } from "../src/data/destinationHubs.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const publicDir = path.join(projectRoot, "public");
const sitemapPath = path.join(publicDir, "sitemap.xml");

const DOMAIN = "https://starlighthotels.in";

// Static canonical URLs (data-driven from destinationHubs.js + core static pages)
const STATIC_CORE_PAGES = [
  { loc: `${DOMAIN}/` },
  { loc: `${DOMAIN}/book-hotels` },
  { loc: `${DOMAIN}/about-us` },
  { loc: `${DOMAIN}/faqs` },
  { loc: `${DOMAIN}/contact` },
  { loc: `${DOMAIN}/partner-with-us` },
];

const HUB_PAGES = Object.values(DESTINATION_HUBS).map((hub) => ({
  loc: `${DOMAIN}/${hub.slug}`,
}));

const STATIC_PAGES = [...STATIC_CORE_PAGES, ...HUB_PAGES];

function escapeXml(unsafe) {
  return String(unsafe)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function formatDate(dateValue) {
  if (!dateValue) return null;
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().split("T")[0];
}

function buildSitemapXml(urlEntries) {
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ];

  for (const entry of urlEntries) {
    lines.push("  <url>");
    lines.push(`    <loc>${escapeXml(entry.loc)}</loc>`);
    if (entry.lastmod) {
      lines.push(`    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`);
    }
    lines.push("  </url>");
  }

  lines.push("</urlset>\n");
  return lines.join("\n");
}

function writeSitemapFile(xmlContent) {
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }
  fs.writeFileSync(sitemapPath, xmlContent, "utf8");

  // Remove deprecated sitemap-new.xml if present
  const deprecatedPath = path.join(publicDir, "sitemap-new.xml");
  if (fs.existsSync(deprecatedPath)) {
    try {
      fs.unlinkSync(deprecatedPath);
    } catch {}
  }
}

function handleFallback(reason) {
  console.warn(
    `[generate-sitemap] Warning: ${reason}. Generating static-only sitemap.xml.`
  );
  writeSitemapFile(buildSitemapXml(STATIC_PAGES));
}

function loadEnvironmentVariables() {
  // 1. Check existing process.env
  let url = process.env.VITE_SUPABASE_URL;
  let key =
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY;

  if (url && key) {
    return { url, key };
  }

  // 2. Try Node built-in loadEnvFile (Node >= 20.6)
  if (typeof process.loadEnvFile === "function") {
    try {
      process.loadEnvFile(path.join(projectRoot, ".env.local"));
    } catch {}
    try {
      process.loadEnvFile(path.join(projectRoot, ".env"));
    } catch {}
  }

  url = process.env.VITE_SUPABASE_URL;
  key =
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY;

  if (url && key) {
    return { url, key };
  }

  // 3. Manual fallback parser for .env files
  const envFiles = [".env.local", ".env"];
  for (const file of envFiles) {
    const fullPath = path.join(projectRoot, file);
    if (fs.existsSync(fullPath)) {
      try {
        const content = fs.readFileSync(fullPath, "utf8");
        for (const line of content.split("\n")) {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith("#")) continue;
          const eqIdx = trimmed.indexOf("=");
          if (eqIdx !== -1) {
            const k = trimmed.slice(0, eqIdx).trim();
            let v = trimmed.slice(eqIdx + 1).trim();
            if (
              (v.startsWith('"') && v.endsWith('"')) ||
              (v.startsWith("'") && v.endsWith("'"))
            ) {
              v = v.slice(1, -1);
            }
            if (!process.env[k]) {
              process.env[k] = v;
            }
          }
        }
      } catch {}
    }
  }

  url = process.env.VITE_SUPABASE_URL;
  key =
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY;

  return { url, key };
}

async function generateSitemapNew() {
  const urlEntries = [...STATIC_PAGES];

  try {
    const { url, key } = loadEnvironmentVariables();

    if (!url || !key) {
      handleFallback("Supabase environment variables not found");
      return;
    }

    let createClient;
    try {
      const supabaseModule = await import("@supabase/supabase-js");
      createClient = supabaseModule.createClient;
    } catch (importErr) {
      handleFallback(
        `Could not import @supabase/supabase-js (${importErr.message})`
      );
      return;
    }

    const client = createClient(url, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    // Read hotel_seo joined to hotels where hotels.is_active = true
    let joinedRows = null;

    try {
      const { data, error } = await client
        .from("hotel_seo")
        .select(`
          city_slug,
          slug,
          hotels!inner (
            id,
            is_active,
            updated_at
          )
        `)
        .eq("hotels.is_active", true);

      if (!error && Array.isArray(data)) {
        joinedRows = data.map((item) => ({
          city_slug: item.city_slug,
          slug: item.slug,
          hotel: item.hotels,
        }));
      }
    } catch {
      joinedRows = null;
    }

    // Fallback: Query active hotels and matching hotel_seo rows separately if join syntax fails
    if (!joinedRows) {
      const { data: activeHotels, error: hotelsErr } = await client
        .from("hotels")
        .select("id, updated_at")
        .eq("is_active", true);

      if (hotelsErr) {
        handleFallback(
          `Supabase hotels query returned an error (${hotelsErr.message})`
        );
        return;
      }

      if (!activeHotels || activeHotels.length === 0) {
        handleFallback("No active hotels returned from Supabase");
        return;
      }

      const hotelMap = new Map(activeHotels.map((h) => [h.id, h]));
      const hotelIds = Array.from(hotelMap.keys());

      const { data: seoRows, error: seoErr } = await client
        .from("hotel_seo")
        .select("hotel_id, city_slug, slug")
        .in("hotel_id", hotelIds);

      if (seoErr) {
        handleFallback(
          `Supabase hotel_seo query returned an error (${seoErr.message})`
        );
        return;
      }

      if (!seoRows || seoRows.length === 0) {
        handleFallback("No hotel_seo rows returned from Supabase");
        return;
      }

      joinedRows = seoRows
        .filter((s) => hotelMap.has(s.hotel_id))
        .map((s) => ({
          city_slug: s.city_slug,
          slug: s.slug,
          hotel: hotelMap.get(s.hotel_id),
        }));
    }

    const seenUrls = new Set(urlEntries.map((e) => e.loc));
    let addedCount = 0;

    for (const row of joinedRows) {
      if (!row.city_slug || !row.slug) continue;
      const hotelLoc = `${DOMAIN}/hotels/${encodeURIComponent(
        row.city_slug
      )}/${encodeURIComponent(row.slug)}`;

      if (seenUrls.has(hotelLoc)) continue;
      seenUrls.add(hotelLoc);

      const entry = { loc: hotelLoc };
      const formattedLastMod = formatDate(row.hotel?.updated_at);
      if (formattedLastMod) {
        entry.lastmod = formattedLastMod;
      }
      urlEntries.push(entry);
      addedCount++;
    }

    writeSitemapFile(buildSitemapXml(urlEntries));
    console.log(
      `[generate-sitemap] Successfully generated sitemap.xml with ${urlEntries.length} URLs (${STATIC_CORE_PAGES.length} static + ${HUB_PAGES.length} hubs + ${addedCount} slug URLs).`
    );
  } catch (err) {
    handleFallback(
      `Unexpected exception during sitemap generation (${err.message})`
    );
  }
}

generateSitemapNew()
  .then(() => process.exit(0))
  .catch((err) => {
    handleFallback(`Top-level failure (${err.message})`);
    process.exit(0);
  });

