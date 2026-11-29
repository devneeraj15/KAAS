import { chromium } from "playwright-chromium";
import * as fs from "fs";
import * as http from "http";
import * as path from "path";

const ROOT_DIR = process.cwd();
const OUT_DIR = path.join(ROOT_DIR, "out");
const PUBLIC_VIDEO_DEST = path.join(ROOT_DIR, "public", "videos", "demo.webm");
const ARTIFACT_DIR = "C:\\Users\\devne\\.gemini\\antigravity\\brain\\163df75d-21e1-4539-94c5-ab97525fddb3";
const ARTIFACT_VIDEO_DEST = path.join(ARTIFACT_DIR, "demo.webm");
const SCRATCH_DIR = path.join(ARTIFACT_DIR, "scratch");
const DEBUG_SCREENSHOT = path.join(SCRATCH_DIR, "debug_screenshot.png");

const BASE_PATH = "/KAAS";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".webm": "video/webm",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".txt": "text/plain; charset=utf-8",
  ".ico": "image/x-icon"
};

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function smoothScrollTo(page, y) {
  await page.evaluate((targetY) => {
    window.scrollTo({ top: targetY, behavior: "smooth" });
  }, y);
  await sleep(700);
}

/**
 * Minimal static HTTP server mimicking GitHub Pages for Next.js static export (`out/`).
 * Serves `/KAAS/...` from `out/...` with `.html` clean-URL resolution.
 */
function startStaticServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      try {
        const reqUrl = new URL(req.url || "/", "http://127.0.0.1");
        let pathname = decodeURIComponent(reqUrl.pathname);

        if (pathname === "/" || pathname === BASE_PATH) {
          pathname = "/";
        } else if (pathname.startsWith(BASE_PATH + "/")) {
          pathname = pathname.slice(BASE_PATH.length);
        }

        const safeRel = path.normalize(pathname).replace(/^(\.\.[\/\\])+/, "").replace(/^[\/\\]+/, "");
        const candidates = [];

        if (!safeRel || safeRel === ".") {
          candidates.push(path.join(OUT_DIR, "index.html"));
        } else {
          const direct = path.join(OUT_DIR, safeRel);
          candidates.push(direct);
          if (!path.extname(direct)) {
            candidates.push(direct + ".html");
            candidates.push(path.join(direct, "index.html"));
          }
        }

        let resolved = null;
        for (const candidate of candidates) {
          if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
            resolved = candidate;
            break;
          }
        }

        if (!resolved) {
          const notFound = path.join(OUT_DIR, "404.html");
          res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
          res.end(fs.existsSync(notFound) ? fs.readFileSync(notFound) : "Not found");
          return;
        }

        const ext = path.extname(resolved).toLowerCase();
        res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
        fs.createReadStream(resolved).pipe(res);
      } catch (err) {
        res.writeHead(500);
        res.end(String(err));
      }
    });

    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({
        server,
        url: `http://127.0.0.1:${addr.port}${BASE_PATH}/`
      });
    });
  });
}

async function run() {
  if (!fs.existsSync(OUT_DIR)) {
    throw new Error("Missing `out/` directory. Run `npm run build` first.");
  }
  fs.mkdirSync(SCRATCH_DIR, { recursive: true });

  let staticServer = null;
  let baseUrl = process.env.DEMO_URL;

  if (!baseUrl) {
    console.log("Starting local static server for production `out/` export...");
    const started = await startStaticServer();
    staticServer = started.server;
    baseUrl = started.url;
  }

  console.log(`Recording target: ${baseUrl}`);
  console.log("Launching Chromium browser...");
  const browser = await chromium.launch({ headless: true });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 1,
    permissions: ["clipboard-read", "clipboard-write"],
    recordVideo: {
      dir: path.join(ROOT_DIR, "videos"),
      size: { width: 1280, height: 720 }
    }
  });

  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  page.setDefaultNavigationTimeout(60000);
  const video = page.video();

  try {
    // 1. Overview Hero & Platform Value Prop
    console.log("1. Opening KAAS x Topmate Overview...");
    await page.goto(baseUrl, { waitUntil: "networkidle" });
    await page.waitForSelector('h1:has-text("Turn every session into")');
    await sleep(2200);
    await page.screenshot({ path: path.join(SCRATCH_DIR, "frame_01_overview.png") });

    // Scroll to Live Impact stats + How it works
    await smoothScrollTo(page, 620);
    await sleep(1600);

    // Scroll to "Why KAAS on topmate — Built to grow the creator economy"
    await smoothScrollTo(page, 1480);
    await sleep(1800);

    // Scroll back to Hero CTA
    await smoothScrollTo(page, 0);
    await sleep(700);

    // 2. Impact Creators Directory & Tag Filtering
    console.log("2. Exploring Impact Creators...");
    await page.click('a:has-text("Explore impact creators")');
    await page.waitForURL("**/mentors**");
    await page.waitForSelector('h1:has-text("Learn from the best")');
    await sleep(1400);

    await page.click('button:has-text("System design")');
    await sleep(1000);

    await page.click('button:has-text("PM interviews")');
    await sleep(1000);
    await page.screenshot({ path: path.join(SCRATCH_DIR, "frame_02_creators.png") });

    // 3. Creator Booking Flow (Aditi Rao -> Akshar Learning Trust, Nashik)
    console.log("3. Booking Aditi Rao...");
    await page.locator('a:has-text("Book now")').first().click();
    await page.waitForURL("**/book**");
    await page.waitForSelector('h1:has-text("Aditi Rao")');
    await sleep(1500);

    // Pick date + time slot
    await page.locator('fieldset:has(legend:has-text("Pick a date")) button').nth(1).click();
    await sleep(600);
    await page.locator('fieldset:has(legend:has-text("Pick a time")) button:has-text("6:00 PM")').click();
    await sleep(600);

    await smoothScrollTo(page, 260);

    // Show cause selection flexibility, then settle on Akshar Learning Trust
    await page.locator('div[role="radiogroup"] button[role="radio"]:has-text("Code Kanya")').click();
    await sleep(550);
    await page.locator('div[role="radiogroup"] button[role="radio"]:has-text("Akshar Learning Trust")').click();
    await sleep(550);

    await page.locator("textarea").fill("Final-round PM prep at a fintech — want feedback on product sense & metrics.");
    await smoothScrollTo(page, 420);
    await sleep(900);
    await page.screenshot({ path: path.join(SCRATCH_DIR, "frame_03_booking.png") });

    // Submit booking
    await page.locator('button[type="submit"]:visible').click();
    await page.waitForURL("**/checkout/simulate**");
    await page.waitForSelector('h1:has-text("Confirm and pay")');
    await sleep(1800);
    await page.screenshot({ path: path.join(SCRATCH_DIR, "frame_04_checkout.png") });

    // 4. Simulated Checkout -> Mentee Dashboard + Social Share Loop
    console.log("4. Completing zero-fee NGO settlement checkout...");
    await page.locator('button[type="submit"]:has-text("Pay")').click();
    await page.waitForURL("**/dashboard/mentee**");
    await page.waitForSelector("text=You're booked with Aditi Rao!");
    await sleep(1600);

    await page.click('button:has-text("Copy share post")');
    await sleep(1100);
    await page.screenshot({ path: path.join(SCRATCH_DIR, "frame_05_mentee_dashboard.png") });

    await smoothScrollTo(page, 280);
    await sleep(1200);

    // 5. Verified Causes Directory
    console.log("5. Viewing Verified Causes...");
    await page.locator('aside nav a:has-text("Causes")').click();
    await page.waitForURL("**/ngos**");
    await page.waitForSelector('h1:has-text("Verified causes")');
    await smoothScrollTo(page, 0);
    await sleep(1600);
    await page.screenshot({ path: path.join(SCRATCH_DIR, "frame_06_causes.png") });

    // 6. Set up KAAS Onboarding (Creator + Indian NGO 80G/12A/Darpan Verification)
    console.log("6. Showcasing Setup Wizard (Creator & NGO compliance)...");
    await page.locator('aside nav a:has-text("Set up KAAS")').click();
    await page.waitForURL("**/signup**");
    await page.waitForSelector("text=How will you use KAAS?");
    await smoothScrollTo(page, 0);
    await sleep(1100);

    await page.click('button:has-text("I\'m a creator")');
    await page.waitForSelector('h1:has-text("Turn on KAAS")');
    await sleep(1000);
    await smoothScrollTo(page, 220);
    await sleep(1000);

    await smoothScrollTo(page, 0);
    await page.click('button:has-text("Back")');
    await sleep(500);

    await page.click('button:has-text("I represent an NGO")');
    await page.waitForSelector('h1:has-text("Register your NGO")');
    await sleep(1100);
    await smoothScrollTo(page, 180);
    await sleep(900);
    await page.screenshot({ path: path.join(SCRATCH_DIR, "frame_07_ngo_setup.png") });

    // 7. Creator Impact Dashboard (Aditi Rao's live impact & Karma points)
    console.log("7. Switching to Creator view (My Impact Dashboard)...");
    await page.locator('aside [role="tablist"][aria-label="Viewing as"] [role="tab"]:has-text("Creator")').click();
    await page.waitForURL("**/dashboard/mentor**");
    await page.waitForSelector('h1:has-text("Welcome back, Aditi")');
    await sleep(1800);

    await page.locator('main button:has-text("Copy")').click();
    await sleep(900);

    await page.locator('main [role="tab"]:has-text("Past")').click();
    await sleep(1200);
    await page.screenshot({ path: path.join(SCRATCH_DIR, "frame_08_creator_dashboard.png") });

    await page.locator('main [role="tab"]:has-text("Upcoming")').click();
    await sleep(1400);

    console.log("Demo recording sequence finished cleanly.");
  } catch (err) {
    console.error("Execution failed during demo recording:", err);
    try {
      await page.screenshot({ path: DEBUG_SCREENSHOT, fullPage: true });
      console.log(`Saved debug screenshot to ${DEBUG_SCREENSHOT}`);
    } catch {}
    throw err;
  } finally {
    await context.close();
    await browser.close();
    if (staticServer) {
      staticServer.close();
    }
  }

  if (!video) {
    throw new Error("No video file generated by Playwright.");
  }

  const rawVideoPath = await video.path();
  console.log(`Raw Playwright recording: ${rawVideoPath}`);

  fs.mkdirSync(path.dirname(PUBLIC_VIDEO_DEST), { recursive: true });
  fs.copyFileSync(rawVideoPath, PUBLIC_VIDEO_DEST);
  console.log(`Updated public video: ${PUBLIC_VIDEO_DEST}`);

  fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
  fs.copyFileSync(rawVideoPath, ARTIFACT_VIDEO_DEST);
  console.log(`Updated artifact video: ${ARTIFACT_VIDEO_DEST}`);

  // Clean up temporary raw file
  try {
    fs.unlinkSync(rawVideoPath);
  } catch {}
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
