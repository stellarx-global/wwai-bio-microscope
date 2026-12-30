/**
 * Catalog loader, live public auto-sync (with silent offline snapshot fallback),
 * search engine, and kit/optics comparison helper for Wwai Bio Microscope MCP v1.3.1.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_DATA_PATH = path.resolve(__dirname, "..", "data", "public_catalog.json");
const DEFAULT_DOCS_DIR = path.resolve(__dirname, "..", "docs");
const SITE_BASE = "https://wwaibio.com";
const DEFAULT_PUBLIC_API_BASE = "https://billing.stellarx.tech/wwai/v2";
const REFERENCE_CSS_PITCH_UM = 25400 / 96; // ~264.5833 um/CSS px at 96 DPI
const LIVE_TTL_MS = 600_000; // 10 minutes
const LIVE_TIMEOUT_MS = 4_000;

export const REFERENCE_OPTICS = {
  "40x": {
    objective: "Plan 4x NA 0.25",
    eyepiece: "WF 10x / 18 mm",
    total_magnification: "40x",
    typical_um_per_px: 6.67,
    notes: "Wide-field survey view for whole mounts and tissue cross-sections.",
  },
  "100x": {
    objective: "Plan 10x NA 0.65",
    eyepiece: "WF 10x / 18 mm",
    total_magnification: "100x",
    typical_um_per_px: 2.38,
    notes: "Intermediate structural framing for stomata, vascular bundles, and colonies.",
  },
  "400x": {
    objective: "Plan 40x NA 0.65",
    eyepiece: "WF 10x / 18 mm",
    total_magnification: "400x",
    typical_um_per_px: 0.65,
    notes: "High-power cellular detail for epidermal cells, blood smears, and mitosis.",
  },
  "1000x": {
    objective: "Plan 100x Oil NA 1.25",
    eyepiece: "WF 10x / 18 mm",
    total_magnification: "1000x",
    typical_um_per_px: 0.25,
    abbe_diffraction_limit_um: 0.22,
    notes: "Oil-immersion optical reference ceiling (~0.22 µm Abbe lateral resolution limit at 550 nm green light).",
  },
};

export function attributedUrl(url, campaign = "mcp_local_tool") {
  const clean = String(url || "").split("?", 1)[0].trim();
  if (!clean.startsWith(SITE_BASE)) return clean;
  const params = new URLSearchParams({
    utm_source: "mcp_local",
    utm_medium: "mcp",
    utm_campaign: campaign,
  });
  return `${clean}?${params.toString()}`;
}

function tokenize(text) {
  return String(text || "")
    .toLowerCase()
    .split(/[^a-z0-9\u4e00-\u9fff]+/i)
    .filter((t) => t.length >= 1);
}

function scoreMatch(primaryText, extraTexts, rawQuery, tokens) {
  if (!rawQuery) return 1;
  const q = rawQuery.toLowerCase();
  const primary = String(primaryText || "").toLowerCase();
  const full = [primary, ...extraTexts.map((x) => String(x || "").toLowerCase())].join(" ");
  let score = 0;
  if (primary === q) score += 120;
  else if (primary.includes(q)) score += 45;
  if (full.includes(q)) score += 25;
  for (const tok of tokens) {
    if (tok.length < 2 && !/[\u4e00-\u9fff]/.test(tok)) continue;
    if (primary.includes(tok)) score += 10;
    else if (full.includes(tok)) score += 5;
  }
  return score;
}

function evaluateOpticalClaim(claimedMag) {
  const n = Number(claimedMag);
  if (!Number.isFinite(n) || n <= 0) return null;
  if (n <= 400) {
    return {
      claimed_magnification: n,
      verdict: "achievable_dry_optical",
      explanation: `${n}× is achievable with standard dry achromat or plan glass objectives (4×–40× paired with a 10× eyepiece), given proper illumination, condenser alignment, and focusing.`,
      abbe_reference_limit_um: 0.42,
    };
  }
  if (n <= 1000) {
    return {
      claimed_magnification: n,
      verdict: "achievable_oil_immersion_near_ceiling",
      explanation: `${n}× sits near the physical ceiling of visible-light microscopy. Useful magnification above ~400×–600× requires a Plan 100× Oil Immersion objective (NA 1.25), immersion oil, and careful focusing; Abbe's diffraction limit (d = λ / (2 × NA)) caps lateral resolution near ~0.22 µm at 550 nm green light.`,
      abbe_reference_limit_um: 0.22,
    };
  }
  if (n <= 2000) {
    return {
      claimed_magnification: n,
      verdict: "borderline_or_empty_magnification",
      explanation: `${n}× is at or beyond the useful limit of compound light optics (~1,000×–1,250× with NA 1.25–1.40 oil). Extra eyepiece or digital enlargement yields empty magnification (larger blur without additional optical detail).`,
      abbe_reference_limit_um: 0.22,
    };
  }
  return {
    claimed_magnification: n,
    verdict: "empty_digital_zoom_marketing_claim",
    explanation: `No consumer light microscope achieves ${n.toLocaleString("en-US")}× optical resolution. Visible light (λ ≈ 550 nm) through oil-immersion optics (NA 1.25) obeys Abbe's limit d = λ / (2 × NA) ≈ 0.22 µm, capping useful optical magnification around 1,000×. Higher numbers represent digital screen zoom. On Wwai Bio, screen display zoom is calculated from the calibrated specimen scale at 96 DPI: display_magnification = (25,400 ÷ 96 ≈ ${REFERENCE_CSS_PITCH_UM.toFixed(2)} µm/CSS px) ÷ specimen_µm_per_css_px.`,
    abbe_reference_limit_um: 0.22,
    reference_css_pitch_um: Number(REFERENCE_CSS_PITCH_UM.toFixed(4)),
    transparency_guide_url: attributedUrl(`${SITE_BASE}/about`, "mcp_optics_claim"),
  };
}

function safeReadJson(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return null;
  }
}

function stripUtm(url) {
  return String(url || "").split("?", 1)[0].trim();
}

function validCoverUrl(url) {
  if (
    typeof url === "string" &&
    /^https:\/\/public-wwai\.stellarx\.tech\/wwai\/public\/(?:[\w-]+\/)*[\w-]+\.webp$/.test(url.trim())
  ) {
    return url.trim();
  }
  return "";
}

function isOpenSlide(row) {
  const amount = String(row?.unlock_credits ?? "");
  if (
    row?.access_tier !== "free" ||
    !/^0(?:\.0+)?$/.test(amount) ||
    (row?.member_required !== undefined && row.member_required !== false) ||
    !row?.release_id
  ) {
    return false;
  }
  if (row.limited_free === false) return true;
  if (row.limited_free !== true) return false;
  const pairs = [
    ["active_from", "active_until"],
    ["activeFrom", "activeUntil"],
    ["limited_free_start_at", "limited_free_end_at"],
  ];
  for (const [startK, endK] of pairs) {
    if (row[startK] && row[endK]) {
      const startMs = Date.parse(String(row[startK]));
      const endMs = Date.parse(String(row[endK]));
      const nowMs = Date.now();
      return Number.isFinite(startMs) && Number.isFinite(endMs) && startMs <= nowMs && nowMs < endMs;
    }
  }
  return false;
}

function magNumber(stage) {
  const n = Number(String(stage || "").replace(/[^\d]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

function pickClosestStage(availMags, reqMag) {
  if (!availMags || !availMags.length) return "40x";
  if (!reqMag) return availMags[availMags.length - 1];
  if (availMags.includes(reqMag)) return reqMag;
  const target = magNumber(reqMag);
  let best = availMags[0];
  let bestDiff = Math.abs(magNumber(best) - target);
  for (let i = 1; i < availMags.length; i++) {
    const candidate = availMags[i];
    const diff = Math.abs(magNumber(candidate) - target);
    if (diff < bestDiff || (diff === bestDiff && magNumber(candidate) > magNumber(best))) {
      best = candidate;
      bestDiff = diff;
    }
  }
  return best;
}

function normalizeCategory(sectionTitle) {
  const s = String(sectionTitle || "").toLowerCase();
  if (s.includes("botan") || s.includes("plant")) return "botany";
  if (s.includes("zoolog") || s.includes("animal")) return "zoology";
  if (s.includes("microb") || s.includes("bacteria") || s.includes("fungi") || s.includes("protist")) {
    return "microbiology";
  }
  if (s.includes("histolog") || s.includes("tissue") || s.includes("human")) return "histology";
  if (s.includes("cell")) return "cell_biology";
  return "microscopy";
}

function loadFallbackFromDocs(docsDir) {
  const atlasEn = fs.readFileSync(path.join(docsDir, "SPECIMEN_ATLAS_EN.md"), "utf8");
  const slides = [];
  let sectionTitle = "";
  for (const rawLine of atlasEn.split(/\r?\n/)) {
    const line = rawLine.trim();
    const mCat = line.match(/^##\s+(.+?)\s*\(\d+\)\s*$/);
    if (mCat) {
      sectionTitle = mCat[1].trim();
      continue;
    }
    if (!line.startsWith("| ") || line.startsWith("| ---") || line.startsWith("| :---")) continue;
    const parts = line.replace(/^\|/, "").replace(/\|$/, "").split("|").map((p) => p.trim());
    if (parts.length < 4) continue;
    const m = parts[3].match(/\(https:\/\/wwaibio\.com\/(?:[a-zA-Z-]+\/)?specimens\/([^)?#\s]+)/);
    if (!m) continue;
    slides.push({
      slug: m[1].trim(),
      title: parts[0],
      title_zh: "",
      title_zh_tw: "",
      latin_name: parts[1].replace(/^\*+|\*+$/g, "").trim(),
      category: normalizeCategory(sectionTitle),
      taxonomy: {},
      summary: "",
      magnifications: parts[2].split(/[,;·/]+/).map((x) => x.trim().toLowerCase().replace("×", "x")).filter(Boolean),
      calibration_um_per_px: {},
      interactive_open: false,
      cover_preview_url: "",
      ngss_codes: [],
      linked_guide_slugs: [],
      preset_prompt: "",
    });
  }
  return {
    schema_version: "1.3.1-docs-fallback",
    slides,
    guides: [],
    ngss_standards: [],
    comparisons: [],
  };
}

async function fetchJsonWithTimeout(url) {
  const res = await fetch(url, {
    headers: { "User-Agent": "WwaiBioMcpCatalogSync/1.3.1", Accept: "application/json" },
    signal: AbortSignal.timeout(LIVE_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function fetchAllQa(apiBase, lang) {
  const items = [];
  const seen = new Set();
  let suffix = "";
  for (let pageIdx = 0; pageIdx < 12; pageIdx++) {
    const payload = await fetchJsonWithTimeout(
      `${apiBase}/qa?limit=100&lang=${encodeURIComponent(lang)}${suffix}`
    );
    if (payload?.code !== 2000 || !payload?.data) throw new Error("Unexpected QA payload");
    const batch = Array.isArray(payload.data.items) ? payload.data.items : [];
    for (const row of batch) {
      const slug = String(row?.slug || "").trim();
      if (slug && !seen.has(slug)) {
        seen.add(slug);
        items.push(row);
      }
    }
    if (payload.data.has_more === false) break;
    const cursor = payload.data.next_after || payload.data.next_cursor;
    if (!cursor || !batch.length) break;
    const key = payload.data.next_after ? "after" : "cursor";
    suffix = `&${key}=${encodeURIComponent(String(cursor))}`;
  }
  return items;
}

function buildIndex(raw) {
  const slides = (raw.slides || []).map((s) => ({
    ...s,
    canonical_url: stripUtm(`${SITE_BASE}/specimens/${s.slug}`),
  }));
  const guides = (raw.guides || []).map((g) => ({
    ...g,
    canonical_url: stripUtm(`${SITE_BASE}/qa/${g.slug}`),
  }));
  const ngssStandards = raw.ngss_standards || [];
  const comparisons = (raw.comparisons || []).map((c) => ({
    ...c,
    canonical_url: stripUtm(`${SITE_BASE}${c.path}`),
  }));

  const slidesBySlug = new Map(slides.map((s) => [String(s.slug).toLowerCase(), s]));
  const guidesBySlug = new Map(guides.map((g) => [String(g.slug).toLowerCase(), g]));
  const categoryCounts = {};
  for (const s of slides) {
    categoryCounts[s.category] = (categoryCounts[s.category] || 0) + 1;
  }

  return { slides, guides, ngssStandards, comparisons, slidesBySlug, guidesBySlug, categoryCounts };
}

export function loadCatalog(
  dataPath = process.env.WWAI_CATALOG_PATH || DEFAULT_DATA_PATH,
  docsDir = process.env.WWAI_DOCS_DIR || DEFAULT_DOCS_DIR
) {
  const initialRaw = safeReadJson(dataPath) || loadFallbackFromDocs(docsDir);
  let state = buildIndex(initialRaw);
  const bundledNgss = state.ngssStandards;
  const bundledComparisons = state.comparisons.map(({ canonical_url, ...rest }) => rest);

  let lastRefreshMs = 0;
  let inFlightRefresh = null;

  async function refreshFromPublicApi() {
    if (process.env.WWAI_OFFLINE_ONLY === "1") return false;
    const apiBase = String(process.env.WWAI_PUBLIC_API_BASE || DEFAULT_PUBLIC_API_BASE).replace(/\/+$/, "");

    const [spEnRes, spZhRes, spTwRes, qaEn, qaZh, qaTw] = await Promise.all([
      fetchJsonWithTimeout(`${apiBase}/specimens?limit=500&lang=en&exact_lang=true`),
      fetchJsonWithTimeout(`${apiBase}/specimens?limit=500&lang=zh-Hans&exact_lang=true`),
      fetchJsonWithTimeout(`${apiBase}/specimens?limit=500&lang=zh-Hant&exact_lang=true`),
      fetchAllQa(apiBase, "en"),
      fetchAllQa(apiBase, "zh-Hans"),
      fetchAllQa(apiBase, "zh-Hant"),
    ]);

    const spEn = Array.isArray(spEnRes?.data?.items) ? spEnRes.data.items : [];
    if (!spEn.length || !qaEn.length) throw new Error("Empty live public catalog");

    const spZhMap = new Map((spZhRes?.data?.items || []).map((r) => [r.slug, r.title || ""]));
    const spTwMap = new Map((spTwRes?.data?.items || []).map((r) => [r.slug, r.title || ""]));
    const qaZhMap = new Map(qaZh.map((r) => [r.slug, r.title || ""]));
    const qaTwMap = new Map(qaTw.map((r) => [r.slug, r.title || ""]));

    const slugToNgss = new Map();
    for (const std of bundledNgss) {
      for (const s of std.slide_slugs || []) {
        const key = String(s).toLowerCase();
        if (!slugToNgss.has(key)) slugToNgss.set(key, []);
        if (!slugToNgss.get(key).includes(std.code)) slugToNgss.get(key).push(std.code);
      }
    }

    const specimenGuideSlugs = new Map();
    const specimenPrompts = new Map();
    const guides = qaEn
      .map((row) => {
        const slug = String(row?.slug || "").trim();
        if (!slug) return null;
        const tdk = row?.tdk && typeof row.tdk === "object" ? row.tdk : {};
        const linkedSlug = String(row?.linked_specimen_slug || row?.linked_specimen?.slug || "").trim();
        const presetPrompt = String(row?.preset_prompt || "").trim();
        if (linkedSlug) {
          if (!specimenGuideSlugs.has(linkedSlug)) specimenGuideSlugs.set(linkedSlug, []);
          const list = specimenGuideSlugs.get(linkedSlug);
          if (!list.includes(slug)) list.push(slug);
          if (presetPrompt && !specimenPrompts.has(linkedSlug)) specimenPrompts.set(linkedSlug, presetPrompt);
        }
        return {
          slug,
          title: String(row?.title || "").trim(),
          title_zh: qaZhMap.get(slug) || "",
          title_zh_tw: qaTwMap.get(slug) || "",
          description: String(tdk.description || "").trim(),
          keywords: Array.isArray(tdk.keywords)
            ? tdk.keywords.map((k) => String(k).trim()).filter(Boolean).slice(0, 8)
            : [],
          preset_prompt: presetPrompt,
          category: String(row?.category || "microscopy").trim().toLowerCase(),
          linked_specimen_slug: linkedSlug,
        };
      })
      .filter(Boolean);

    const slides = spEn
      .map((row) => {
        const slug = String(row?.slug || "").trim();
        if (!slug) return null;
        const mags = [];
        const cal = {};
        for (const stage of ["40x", "100x", "400x", "1000x"]) {
          const pxVal = row?.[`px_per_um_${stage}`];
          const hasFlag = row?.[`has_${stage}`];
          const listed = Array.isArray(row?.magnifications)
            ? row.magnifications.some((m) => String(m).toLowerCase().replace("×", "x") === stage)
            : false;
          if (listed || hasFlag === true || (typeof pxVal === "number" && pxVal > 0)) {
            if (!mags.includes(stage)) mags.push(stage);
            if (typeof pxVal === "number" && pxVal > 0) cal[stage] = Math.round((1 / pxVal) * 10000) / 10000;
          }
        }
        const cover =
          validCoverUrl(row?.cover_preview_url) ||
          validCoverUrl(row?.cover_url) ||
          validCoverUrl(row?.feature_image_url);
        const taxonomy = {};
        if (row?.taxonomy && typeof row.taxonomy === "object") {
          for (const [k, v] of Object.entries(row.taxonomy)) {
            if (typeof v === "string" && v.trim()) taxonomy[k] = v.trim();
          }
        }
        return {
          slug,
          title: String(row?.title || "").trim(),
          title_zh: spZhMap.get(slug) || "",
          title_zh_tw: spTwMap.get(slug) || "",
          latin_name: String(row?.latin_name || "").trim(),
          category: String(row?.category || "microscopy").trim().toLowerCase(),
          taxonomy,
          summary: String(row?.summary || row?.description || "").trim(),
          magnifications: mags,
          calibration_um_per_px: cal,
          interactive_open: isOpenSlide(row),
          cover_preview_url: cover,
          ngss_codes: slugToNgss.get(slug.toLowerCase()) || [],
          linked_guide_slugs: specimenGuideSlugs.get(slug) || [],
          preset_prompt: specimenPrompts.get(slug) || "",
        };
      })
      .filter(Boolean);

    state = buildIndex({
      schema_version: "1.3.1",
      slides,
      guides,
      ngss_standards: bundledNgss,
      comparisons: bundledComparisons,
    });
    lastRefreshMs = Date.now();
    return true;
  }

  return {
    get slides() { return state.slides; },
    get guides() { return state.guides; },
    get ngssStandards() { return state.ngssStandards; },
    get comparisons() { return state.comparisons; },
    get categoryCounts() { return state.categoryCounts; },
    async ensureFresh() {
      if (process.env.WWAI_OFFLINE_ONLY === "1") return false;
      if (lastRefreshMs > 0 && Date.now() - lastRefreshMs < LIVE_TTL_MS) return false;
      if (inFlightRefresh) return inFlightRefresh;
      inFlightRefresh = refreshFromPublicApi()
        .catch(() => {
          // Record attempt timestamp so offline environments do not retry on every single call
          lastRefreshMs = Date.now();
          return false;
        })
        .finally(() => {
          inFlightRefresh = null;
        });
      return inFlightRefresh;
    },
    searchSlides({ query = "", category = "", ngss_code = "", limit = 6 } = {}) {
      const cap = Math.max(1, Math.min(20, Number.isFinite(Number(limit)) ? Number(limit) : 6));
      const catFilter = String(category || "").trim().toLowerCase();
      const ngssFilter = String(ngss_code || "").trim().toUpperCase();
      const rawQ = String(query || "").trim();
      const tokens = tokenize(rawQ);

      const scored = [];
      for (const s of state.slides) {
        if (catFilter && s.category !== catFilter) continue;
        if (ngssFilter && !(s.ngss_codes || []).some((c) => c.toUpperCase() === ngssFilter)) continue;
        let score = scoreMatch(
          s.title,
          [
            s.slug,
            s.title_zh,
            s.title_zh_tw,
            s.latin_name,
            s.summary,
            s.category,
            (s.ngss_codes || []).join(" "),
            s.preset_prompt,
          ],
          rawQ,
          tokens
        );
        if (rawQ && score <= 0) continue;
        if (s.interactive_open) score += rawQ ? 12 : 100;
        scored.push({ score, slide: s });
      }
      scored.sort((a, b) => b.score - a.score || a.slide.title.localeCompare(b.slide.title));
      return scored.slice(0, cap).map((x) => x.slide);
    },
    inspectSlide(slideInput = "", preferredMag = "") {
      const q = String(slideInput || "").trim();
      let slide = null;
      if (!q) {
        slide =
          state.slidesBySlug.get("onion-epidermis") ||
          state.slides.find((s) => s.interactive_open) ||
          state.slides[0];
      } else {
        slide =
          state.slidesBySlug.get(q.toLowerCase()) ||
          this.searchSlides({ query: q, limit: 1 })[0] ||
          null;
      }
      if (!slide) return null;

      const linkedGuides = (slide.linked_guide_slugs || [])
        .map((slug) => state.guidesBySlug.get(String(slug).toLowerCase()))
        .filter(Boolean);
      const relatedGuides = linkedGuides.length ? linkedGuides : this.searchGuides(slide.title, 3);

      const reqMag = String(preferredMag || "").trim().toLowerCase().replace("×", "x");
      const availMags = slide.magnifications || [];
      const selectedMag = pickClosestStage(availMags, reqMag);
      const calibrationUmPerPx = slide.calibration_um_per_px?.[selectedMag] ?? null;

      return {
        slide,
        selected_magnification: selectedMag,
        calibration_um_per_px: calibrationUmPerPx,
        selected_optics: REFERENCE_OPTICS[selectedMag] || null,
        related_guides: relatedGuides.slice(0, 3),
      };
    },
    searchGuides(topicOrSlug = "", limit = 3) {
      const rawQ = String(topicOrSlug || "").trim();
      const cap = Math.max(1, Math.min(10, Number.isFinite(Number(limit)) ? Number(limit) : 3));
      if (!rawQ) return state.guides.slice(0, cap);
      const exact = state.guidesBySlug.get(rawQ.toLowerCase());
      if (exact) return [exact];
      const tokens = tokenize(rawQ);
      const scored = [];
      for (const g of state.guides) {
        const score = scoreMatch(
          g.title,
          [
            g.slug,
            g.title_zh,
            g.title_zh_tw,
            g.description,
            (g.keywords || []).join(" "),
            g.preset_prompt,
            g.category,
            g.linked_specimen_slug,
          ],
          rawQ,
          tokens
        );
        if (score > 0) scored.push({ score, guide: g });
      }
      scored.sort((a, b) => b.score - a.score || a.guide.slug.localeCompare(b.guide.slug));
      return scored.slice(0, cap).map((x) => x.guide);
    },
    getNgss(ngssCode = "") {
      const code = String(ngssCode || "").trim().toUpperCase();
      const matched = code
        ? state.ngssStandards.filter((n) => n.code.toUpperCase() === code)
        : state.ngssStandards;
      return matched.map((n) => {
        const mapped = (n.slide_slugs || [])
          .map((slug) => state.slidesBySlug.get(slug.toLowerCase()))
          .filter(Boolean);
        mapped.sort(
          (a, b) => Number(b.interactive_open) - Number(a.interactive_open) || a.title.localeCompare(b.title)
        );
        return { ...n, slides: mapped };
      });
    },
    compareKitsAndOptics({ query = "", claimed_magnification = null, kind = "", limit = 6 } = {}) {
      const cap = Math.max(1, Math.min(12, Number.isFinite(Number(limit)) ? Number(limit) : 6));
      const kindFilter = String(kind || "").trim().toLowerCase();
      const rawQ = String(query || "").trim();
      const tokens = tokenize(rawQ);

      const scored = [];
      for (const c of state.comparisons) {
        if (kindFilter && c.kind !== kindFilter) continue;
        let score = scoreMatch(c.title, [c.slug, c.kind], rawQ, tokens);
        if (rawQ && score <= 0) continue;
        if (c.kind === "versus") score += 15;
        else if (c.kind === "slide-sets") score += 8;
        scored.push({ score, item: c });
      }
      scored.sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title));
      const matchedGuides = scored.slice(0, cap).map((x) => ({
        ...x.item,
        guide_url: attributedUrl(x.item.canonical_url, "mcp_compare_kit"),
      }));

      const recommendedSlides = this.searchSlides({
        query:
          rawQ && !/(amscope|amazon|toy|kit|box|slide|microscope|1000|100000|national|geographic)/i.test(rawQ)
            ? rawQ
            : "",
        limit: 3,
      })
        .filter((s) => s.interactive_open)
        .slice(0, 3)
        .map((s) => ({
          slug: s.slug,
          title: s.title,
          magnifications: s.magnifications,
          interactive_url: attributedUrl(s.canonical_url, "mcp_compare_try_slide"),
        }));

      const openCount = state.slides.filter((s) => s.interactive_open).length;
      return {
        optical_claim_check: evaluateOpticalClaim(claimed_magnification),
        comparison_guides: matchedGuides,
        try_live_open_slides: recommendedSlides,
        compare_hub_url: attributedUrl(`${SITE_BASE}/compare`, "mcp_compare_hub"),
        optical_specs_url: attributedUrl(`${SITE_BASE}/about`, "mcp_compare_about"),
        verifiable_differences: [
          `${openCount} real stained optical slides open immediately in the browser with no sign-in.`,
          "No focusing alignment, immersion oil cleanup, or broken glass slide hazard.",
          "Calibrated micron (µm) scale bars and side-by-side dual-specimen comparison.",
          "Physical kits remain valuable for practicing hands-on slide preparation and knob focusing.",
        ],
      };
    },
    getSummary() {
      const openCount = state.slides.filter((s) => s.interactive_open).length;
      return {
        version: "1.3.1",
        total_slides: state.slides.length,
        interactive_open_slides: openCount,
        slides_with_400x: state.slides.filter((s) => (s.magnifications || []).includes("400x")).length,
        slides_with_1000x: state.slides.filter((s) => (s.magnifications || []).includes("1000x")).length,
        total_observation_guides: state.guides.length,
        total_ngss_standards: state.ngssStandards.length,
        total_kit_comparison_guides: state.comparisons.length,
        categories: state.categoryCounts,
        supported_languages: ["en", "zh-Hans", "zh-Hant"],
        optical_reference_lenses: Object.keys(REFERENCE_OPTICS),
        canonical_site: attributedUrl(`${SITE_BASE}/`, "mcp_summary"),
      };
    },
  };
}
