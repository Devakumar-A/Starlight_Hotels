import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer";
import { createClient } from "@supabase/supabase-js";
import { DESTINATION_HUBS } from "../src/data/destinationHubs.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const distDir = path.join(projectRoot, "dist");

const isStrict = process.argv.includes("--strict") || Boolean(process.env.NETLIFY);

// 1. Static Pages & Data-Driven SEO Hub Routes from destinationHubs.js
const STATIC_CORE_PAGES = [
  "/",
  "/book-hotels",
  "/about-us",
  "/faqs",
  "/contact",
  "/partner-with-us",
  "/terms",
  "/privacy",
];

const HUB_ROUTES = Object.values(DESTINATION_HUBS).map((hub) => `/${hub.slug}`);
const CORE_ROUTES = [...STATIC_CORE_PAGES, ...HUB_ROUTES];

// MIME types for local preview server
const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
};

// ---------------------------------------------------------------------------
// 1. Fetch 17 Hotel Slug Routes from Supabase
// ---------------------------------------------------------------------------
function getSupabaseConfig() {
  let url = process.env.VITE_SUPABASE_URL;
  let key =
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY;

  if (url && key) return { url, key };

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

  return {
    url: url || "https://useiefsdsvidgkvrtfsj.supabase.co",
    key: key || "sb_publishable_agKbbIR8oHP0ALZk8lkgJw_0f2e958-",
  };
}

async function getHotelSlugRoutes() {
  try {
    const { url, key } = getSupabaseConfig();
    const supabase = createClient(url, key);

    const { data: activeHotels, error: hError } = await supabase
      .from("hotels")
      .select("id")
      .eq("is_active", true);

    if (hError || !Array.isArray(activeHotels)) {
      console.warn(
        "[prerender] Could not fetch active hotels from Supabase:",
        hError?.message
      );
      if (isStrict) {
        throw new Error(
          `Failed to fetch active hotels from Supabase in strict mode: ${hError?.message}`
        );
      }
      return [];
    }

    const activeIds = activeHotels.map((h) => h.id);

    const { data: seoRows, error: sError } = await supabase
      .from("hotel_seo")
      .select("hotel_id, city_slug, slug")
      .in("hotel_id", activeIds);

    if (sError || !Array.isArray(seoRows)) {
      console.warn(
        "[prerender] Could not fetch hotel_seo rows:",
        sError?.message
      );
      if (isStrict) {
        throw new Error(
          `Failed to fetch hotel_seo rows in strict mode: ${sError?.message}`
        );
      }
      return [];
    }

    const slugRoutes = seoRows
      .filter((r) => r.city_slug && r.slug)
      .map((r) => `/hotels/${r.city_slug}/${r.slug}`);

    if (isStrict && slugRoutes.length === 0) {
      throw new Error(
        "Strict mode failure: 0 hotel slug routes found in hotel_seo."
      );
    }

    return slugRoutes;
  } catch (err) {
    console.warn(
      "[prerender] Error loading hotel slug routes:",
      err.message
    );
    if (isStrict) {
      throw err;
    }
    return [];
  }
}

// ---------------------------------------------------------------------------
// 2. Ephemeral Static File Server for dist/
// ---------------------------------------------------------------------------
function createStaticServer() {
  const spaFallbackHtml = fs.readFileSync(
    path.join(distDir, "index.html"),
    "utf8"
  );

  const server = http.createServer((req, res) => {
    try {
      const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
      let pathname = decodeURIComponent(parsedUrl.pathname);

      let filePath = path.join(distDir, pathname);

      // Check if exact file exists
      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        const ext = path.extname(filePath).toLowerCase();
        const contentType = MIME_TYPES[ext] || "application/octet-stream";
        res.writeHead(200, { "Content-Type": contentType });
        fs.createReadStream(filePath).pipe(res);
        return;
      }

      // Check if flat prerendered <route>.html exists (Netlify Pretty URLs behavior)
      const normalizedClean = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
      const flatHtml = path.join(distDir, `${normalizedClean.replace(/^\//, "")}.html`);
      if (normalizedClean !== "/" && fs.existsSync(flatHtml) && fs.statSync(flatHtml).isFile()) {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        fs.createReadStream(flatHtml).pipe(res);
        return;
      }

      // Check if directory with index.html exists
      const dirIndex = path.join(filePath, "index.html");
      if (fs.existsSync(dirIndex) && fs.statSync(dirIndex).isFile()) {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        fs.createReadStream(dirIndex).pipe(res);
        return;
      }

      // SPA fallback
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(spaFallbackHtml);
    } catch (err) {
      res.writeHead(500);
      res.end("Internal Server Error: " + err.message);
    }
  });

  return new Promise((resolve, reject) => {
    server.listen(0, "127.0.0.1", () => {
      const port = server.address().port;
      resolve({ server, port });
    });
    server.on("error", reject);
  });
}

// ---------------------------------------------------------------------------
// 3. HTML Head Tag Sanitizer & Deduplicator
// ---------------------------------------------------------------------------
function cleanHeadTags(html, route) {
  // Always strip ephemeral local prerender server origin so links/assets stay relative
  html = html.replace(/https?:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?/gi, "");

  if (route === "/") return html;

  // 1. Keep only the first <title>
  let titleCount = 0;
  html = html.replace(/<title[^>]*>[\s\S]*?<\/title>/gi, (match) => {
    titleCount++;
    return titleCount === 1 ? match : "";
  });

  // 2. Remove default fallback tags from root index.html if on subpages
  html = html.replace(
    /<meta\s+name=["']description["']\s+content=["'](?:Discover handpicked luxury|Book) hotels[^"']*["']\s*\/?>\s*/gi,
    ""
  );
  html = html.replace(
    /<meta\s+property=["']og:description["']\s+content=["'](?:Discover handpicked luxury|Book) hotels[^"']*["']\s*\/?>\s*/gi,
    ""
  );
  html = html.replace(
    /<meta\s+name=["']twitter:description["']\s+content=["'](?:Discover handpicked luxury|Book) hotels[^"']*["']\s*\/?>\s*/gi,
    ""
  );
  html = html.replace(
    /<meta\s+property=["']og:title["']\s+content=["']Starlight Hotels \| (?:Luxury Stays &amp; Resorts in South India|Hotels &amp; Rooms in Pondicherry, Chennai &amp; Kodaikanal|Pondicherry, Chennai &amp; Kodaikanal Stays)["']\s*\/?>\s*/gi,
    ""
  );
  html = html.replace(
    /<meta\s+name=["']twitter:title["']\s+content=["']Starlight Hotels \| (?:Luxury Stays &amp; Resorts in South India|Hotels &amp; Rooms in Pondicherry, Chennai &amp; Kodaikanal|Pondicherry, Chennai &amp; Kodaikanal Stays)["']\s*\/?>\s*/gi,
    ""
  );

  // 3. Deduplicate meta name="description"
  let descCount = 0;
  html = html.replace(
    /<meta[^>]*name=["']description["'][^>]*content=["'][^"']*["'][^>]*>\s*/gi,
    (match) => {
      descCount++;
      return descCount === 1 ? match : "";
    }
  );

  // 4. Deduplicate meta property="og:description"
  let ogDescCount = 0;
  html = html.replace(
    /<meta[^>]*property=["']og:description["'][^>]*content=["'][^"']*["'][^>]*>\s*/gi,
    (match) => {
      ogDescCount++;
      return ogDescCount === 1 ? match : "";
    }
  );

  // 5. Deduplicate meta name="twitter:description"
  let twDescCount = 0;
  html = html.replace(
    /<meta[^>]*name=["']twitter:description["'][^>]*content=["'][^"']*["'][^>]*>\s*/gi,
    (match) => {
      twDescCount++;
      return twDescCount === 1 ? match : "";
    }
  );

  // 6. Deduplicate canonical
  let canonCount = 0;
  html = html.replace(
    /<link[^>]*rel=["']canonical["'][^>]*href=["'][^"']*["'][^>]*>\s*/gi,
    (match) => {
      canonCount++;
      return canonCount === 1 ? match : "";
    }
  );

  // 7. Deduplicate meta name="robots" (keep only one tag)
  let robotsCount = 0;
  html = html.replace(
    /<meta[^>]*name=["']robots["'][^>]*content=["'][^"']*["'][^>]*>\s*/gi,
    (match) => {
      robotsCount++;
      return robotsCount === 1 ? match : "";
    }
  );

  return html;
}

// ---------------------------------------------------------------------------
// 4. Prerender Route Handler
// ---------------------------------------------------------------------------
async function prerenderPage(browser, baseUrl, route) {
  const page = await browser.newPage();
  try {
    // 1. Set prerender flag before any scripts run
    await page.evaluateOnNewDocument(() => {
      window.__PRERENDER__ = true;
    });

    // 2. Set realistic viewport
    await page.setViewport({ width: 1280, height: 800 });

    const pageUrl = `${baseUrl}${route}`;
    await page.goto(pageUrl, {
      waitUntil: ["load", "networkidle2"],
      timeout: 30000,
    });

    // 3. Wait until real content is loaded
    await page.waitForFunction(
      () => {
        // Must not be empty title
        if (!document.title || document.title.trim().length === 0) return false;
        // Must not be 404
        if (document.title.includes("Page Not Found")) return false;
        // Must have main container
        const main = document.querySelector("main") || document.querySelector("article");
        if (!main) return false;
        // Must not be in loading state
        const isLegalRoute =
          window.location.pathname === "/terms" ||
          window.location.pathname === "/privacy";
        const skeleton = isLegalRoute
          ? null
          : document.querySelector(".animate-pulse");
        if (skeleton) return false;
        // If not home, check for JSON-LD tag
        if (window.location.pathname !== "/") {
          const jsonLd = document.querySelector('script[type="application/ld+json"]');
          if (!jsonLd) return false;
        }
        return true;
      },
      { timeout: 15000 }
    );

    // Minor settling wait to ensure Helmet attributes finish writing
    await new Promise((r) => setTimeout(r, 400));

    // 4. Capture rendered HTML
    let html = await page.content();

    // Clean up duplicate head tags and unmanaged root fallback meta tags
    html = cleanHeadTags(html, route);

    // 5. Write flat dist/<route>.html so Netlify serves clean URLs (no trailing slash) with 200 OK
    let targetFile;
    if (route === "/") {
      targetFile = path.join(distDir, "index.html");
    } else {
      const cleanRel = route.replace(/^\/+|\/+$/g, "");
      targetFile = path.join(distDir, `${cleanRel}.html`);
      fs.mkdirSync(path.dirname(targetFile), { recursive: true });
      const legacyDirIndex = path.join(distDir, cleanRel, "index.html");
      if (fs.existsSync(legacyDirIndex)) {
        fs.rmSync(path.join(distDir, cleanRel), { recursive: true, force: true });
      }
    }

    fs.writeFileSync(targetFile, html, "utf8");
    return { success: true, file: targetFile };
  } catch (err) {
    if (isStrict) {
      throw new Error(`Failed to prerender ${route}: ${err.message}`);
    }
    console.warn(`[prerender] Warning: Failed on ${route} (${err.message}). Leaving SPA fallback.`);
    return { success: false, error: err.message };
  } finally {
    await page.close().catch(() => {});
  }
}

async function launchBrowser() {
  const envExecutable =
    process.env.CHROME_PATH || process.env.PUPPETEER_EXECUTABLE_PATH;
  const baseArgs = [
    "--no-sandbox",
    "--disable-setuid-sandbox",
    "--disable-dev-shm-usage",
  ];

  try {
    return await puppeteer.launch({
      headless: true,
      ...(envExecutable ? { executablePath: envExecutable } : {}),
      args: baseArgs,
    });
  } catch (launchErr) {
    if (process.platform !== "linux") {
      throw launchErr;
    }

    console.warn(
      `[prerender] Default Chromium launch failed (${launchErr.message}); retrying with @sparticuz/chromium...`
    );
    const { default: chromium } = await import("@sparticuz/chromium");
    const executablePath = await chromium.executablePath();
    return puppeteer.launch({
      args: [...new Set([...(chromium.args || []), ...baseArgs])],
      defaultViewport: chromium.defaultViewport || { width: 1280, height: 800 },
      executablePath,
      headless: chromium.headless ?? true,
    });
  }
}

// ---------------------------------------------------------------------------
// 4. Main Prerender Execution Flow
// ---------------------------------------------------------------------------
async function main() {
  const startTime = Date.now();
  console.log(`[prerender] Starting prerender snapshot (${isStrict ? "STRICT" : "TOLERANT"} mode)...`);

  if (!fs.existsSync(distDir)) {
    throw new Error("[prerender] dist/ directory not found. Please run 'vite build' first.");
  }

  // Backup original SPA index.html
  const originalSpaIndex = path.join(distDir, "_spa_index.html");
  if (!fs.existsSync(originalSpaIndex)) {
    fs.copyFileSync(path.join(distDir, "index.html"), originalSpaIndex);
  }

  // Start local preview server
  const { server, port } = await createStaticServer();
  const baseUrl = `http://127.0.0.1:${port}`;
  console.log(`[prerender] Local server running on port ${port}`);

  // Resolve all routes
  const hotelRoutes = await getHotelSlugRoutes();
  const allRoutes = [...CORE_ROUTES, ...hotelRoutes];
  const uniqueRoutes = Array.from(new Set(allRoutes));

  console.log(`[prerender] Queued ${uniqueRoutes.length} routes (${hotelRoutes.length} hotel slug routes, ${HUB_ROUTES.length} hubs, ${STATIC_CORE_PAGES.length} core pages)`);

  const browser = await launchBrowser();

  let succeeded = 0;
  let failed = 0;

  try {
    for (const route of uniqueRoutes) {
      process.stdout.write(`  Prerendering ${route}... `);
      const res = await prerenderPage(browser, baseUrl, route);
      if (res.success) {
        succeeded++;
        console.log("✓");
      } else {
        failed++;
        console.log("✗");
      }
    }
  } finally {
    await browser.close().catch(() => {});
    server.close();
  }

  const durationSec = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`[prerender] Finished in ${durationSec}s. (${succeeded} succeeded, ${failed} failed)`);

  if (isStrict && failed > 0) {
    console.error(`[prerender] Strict mode failure: ${failed} routes failed to prerender.`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("[prerender] Execution error:", err);
  if (isStrict) {
    process.exit(1);
  }
});

