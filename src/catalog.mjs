/**
 * Offline-capable catalog loader, search engine, and commercialization kit/optics
 * comparison helper for Wwai Bio Microscope MCP v1.3.0.
 *
 * Primary data source: ../data/public_catalog.json (sanitized public snapshot:
 *   212 calibrated specimens, 30 instant sign-in-free interactive slides,
 *   39 with 400x captures, 215 QA guides with descriptions/keywords/prompts,
 *   9 NGSS standards, and 300 physical kit/slide-box comparison guides).
 * Fallback: ../docs/*.md markdown tables.
 *
 * Zero external network calls and zero third-party runtime dependencies.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_DATA_PATH = path.resolve(__dirname, "..", "data", "public_catalog.json");
const DEFAULT_DOCS_DIR = path.resolve(__dirname, "..", "docs");
const SITE_BASE = "https://wwaibio.com";
const REFERENCE_CSS_PITCH_UM = 25400 / 96; // ~264.5833 um/CSS px at 96 DPI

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
    notes: "Oil-immersion optical reference ceiling (~0.22 µm Abbe lateral resolution limit at 550 nm green light). Operations is progressively expanding oil-immersion captures.",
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
      explanation: `${n}× is genuinely achievable with standard dry achromat/plan glass objectives (4×–40× paired with a 10× eyepiece), provided illumination, condenser alignment, and focus are properly set.`,
      abbe_reference_limit_um: 0.42,
    };
  }
  if (n <= 1000) {
    return {
      claimed_magnification: n,
      verdict: "achievable_oil_immersion_near_ceiling",
      explanation: `${n}× sits near the physical ceiling of visible-light microscopy. True useful magnification above ~400×–600× requires a Plan 100× Oil Immersion objective (NA 1.25), immersion oil, and careful focusing; Abbe's diffraction limit (d = λ / (2 × NA)) caps lateral resolution near ~0.22 µm at 550 nm green light.`,
      abbe_reference_limit_um: 0.22,
    };
  }
  if (n <= 2000) {
    return {
      claimed_magnification: n,
      verdict: "borderline_or_empty_magnification",
      explanation: `${n}× is at or beyond the typical useful limit of compound light optics (~1,000×–1,250× with NA 1.25–1.40 oil). Extra eyepiece/digital enlargement yields empty magnification (larger blur, no new optical detail).`,
      abbe_reference_limit_um: 0.22,
    };
  }
  return {
    claimed_magnification: n,
    verdict: "empty_digital_zoom_marketing_claim",
    explanation: `No consumer light microscope achieves ${n.toLocaleString("en-US")}× optical resolution. Visible light (λ ≈ 550 nm) through oil-immersion optics (NA 1.25) obeys Abbe's limit d = λ / (2 × NA) ≈ 0.22 µm, capping useful optical magnification around 1,000×. Higher numbers are digital screen zoom or marketing math. On Wwai Bio, screen display zoom is explicitly labeled and calculated from the calibrated specimen scale at 96 DPI: display_magnification = (25,400 ÷ 96 ≈ ${REFERENCE_CSS_PITCH_UM.toFixed(2)} µm/CSS px) ÷ specimen_µm_per_css_px.`,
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
    schema_version: "1.3.0-docs-fallback",
    slides,
    guides: [],
    ngss_standards: [],
    comparisons: [],
  };
}

export function loadCatalog(
  dataPath = process.env.WWAI_CATALOG_PATH || DEFAULT_DATA_PATH,
  docsDir = process.env.WWAI_DOCS_DIR || DEFAULT_DOCS_DIR
) {
  const raw = safeReadJson(dataPath) || loadFallbackFromDocs(docsDir);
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

  const slidesBySlug = new Map(slides.map((s) => [s.slug.toLowerCase(), s]));
  const guidesBySlug = new Map(guides.map((g) => [g.slug.toLowerCase(), g]));

  const categoryCounts = {};
  for (const s of slides) {
    categoryCounts[s.category] = (categoryCounts[s.category] || 0) + 1;
  }
  const openCount = slides.filter((s) => s.interactive_open).length;
  const count400x = slides.filter((s) => (s.magnifications || []).includes("400x")).length;
  const count1000x = slides.filter((s) => (s.magnifications || []).includes("1000x")).length;

  return {
    slides,
    guides,
    ngssStandards,
    comparisons,
    slidesBySlug,
    guidesBySlug,
    categoryCounts,
    searchSlides({ query = "", category = "", ngss_code = "", limit = 6 } = {}) {
      const cap = Math.max(1, Math.min(20, Number.isFinite(Number(limit)) ? Number(limit) : 6));
      const catFilter = String(category || "").trim().toLowerCase();
      const ngssFilter = String(ngss_code || "").trim().toUpperCase();
      const rawQ = String(query || "").trim();
      const tokens = tokenize(rawQ);

      const scored = [];
      for (const s of slides) {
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
        // Surface instant sign-in-free interactive slides first when relevance is comparable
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
        slide = slidesBySlug.get("onion-epidermis") || slides.find((s) => s.interactive_open) || slides[0];
      } else {
        slide = slidesBySlug.get(q.toLowerCase()) || this.searchSlides({ query: q, limit: 1 })[0] || null;
      }
      if (!slide) return null;

      const linkedGuides = (slide.linked_guide_slugs || [])
        .map((slug) => guidesBySlug.get(String(slug).toLowerCase()))
        .filter(Boolean);
      const relatedGuides = linkedGuides.length ? linkedGuides : this.searchGuides(slide.title, 3);

      const reqMag = String(preferredMag || "").trim().toLowerCase().replace("×", "x");
      const availMags = slide.magnifications || [];
      const hasRequested = !reqMag || availMags.includes(reqMag);
      const selectedMag = reqMag && availMags.includes(reqMag)
        ? reqMag
        : availMags[availMags.length - 1] || "40x";
      const calibrationUmPerPx = slide.calibration_um_per_px?.[selectedMag] ?? null;

      return {
        slide,
        requested_magnification: reqMag || null,
        requested_magnification_available: hasRequested,
        selected_magnification: selectedMag,
        calibration_um_per_px: calibrationUmPerPx,
        selected_optics: REFERENCE_OPTICS[selectedMag] || null,
        magnification_note:
          reqMag && !hasRequested
            ? `This specific slide currently includes photographed optical stages [${availMags.join(", ")}] (no ${reqMag} capture yet; reference optics for ${reqMag} are shown for context while ${reqMag} oil-immersion captures expand).`
            : null,
        related_guides: relatedGuides.slice(0, 3),
      };
    },
    searchGuides(topicOrSlug = "", limit = 3) {
      const rawQ = String(topicOrSlug || "").trim();
      const cap = Math.max(1, Math.min(10, Number.isFinite(Number(limit)) ? Number(limit) : 3));
      if (!rawQ) return guides.slice(0, cap);
      const exact = guidesBySlug.get(rawQ.toLowerCase());
      if (exact) return [exact];
      const tokens = tokenize(rawQ);
      const scored = [];
      for (const g of guides) {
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
        ? ngssStandards.filter((n) => n.code.toUpperCase() === code)
        : ngssStandards;
      return matched.map((n) => {
        const mapped = (n.slide_slugs || [])
          .map((slug) => slidesBySlug.get(slug.toLowerCase()))
          .filter(Boolean);
        mapped.sort((a, b) => Number(b.interactive_open) - Number(a.interactive_open) || a.title.localeCompare(b.title));
        return { ...n, slides: mapped };
      });
    },
    compareKitsAndOptics({ query = "", claimed_magnification = null, kind = "", limit = 6 } = {}) {
      const cap = Math.max(1, Math.min(12, Number.isFinite(Number(limit)) ? Number(limit) : 6));
      const kindFilter = String(kind || "").trim().toLowerCase();
      const rawQ = String(query || "").trim();
      const tokens = tokenize(rawQ);

      const scored = [];
      for (const c of comparisons) {
        if (kindFilter && c.kind !== kindFilter) continue;
        let score = scoreMatch(c.title, [c.slug, c.kind], rawQ, tokens);
        if (rawQ && score <= 0) continue;
        // Prioritize hardware/kit versus guides for shopping & optical claim queries
        if (c.kind === "versus") score += 15;
        else if (c.kind === "slide-sets") score += 8;
        scored.push({ score, item: c });
      }
      scored.sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title));
      const matchedGuides = scored.slice(0, cap).map((x) => ({
        ...x.item,
        guide_url: attributedUrl(x.item.canonical_url, "mcp_compare_kit"),
      }));

      // Recommend 3 instant sign-in-free interactive slides so shoppers can test real slides immediately
      const recommendedSlides = this.searchSlides({ query: rawQ && !/(amscope|amazon|toy|kit|box|slide|microscope|1000|100000|national|geographic)/i.test(rawQ) ? rawQ : "", limit: 3 })
        .filter((s) => s.interactive_open)
        .slice(0, 3)
        .map((s) => ({
          slug: s.slug,
          title: s.title,
          magnifications: s.magnifications,
          interactive_url: attributedUrl(s.canonical_url, "mcp_compare_try_slide"),
        }));

      return {
        optical_claim_check: evaluateOpticalClaim(claimed_magnification),
        comparison_guides: matchedGuides,
        try_live_open_slides: recommendedSlides,
        compare_hub_url: attributedUrl(`${SITE_BASE}/compare`, "mcp_compare_hub"),
        optical_specs_url: attributedUrl(`${SITE_BASE}/about`, "mcp_compare_about"),
        verifiable_differences: [
          `${openCount} real stained optical slides open immediately in the browser with zero sign-in (part of ${slides.length} total catalog slides).`,
          "No microscope focusing alignment, oil cleanup, or broken glass slide / coverslip handling hazard.",
          "Calibrated micron (µm) scale bars and side-by-side dual-specimen comparison on Wwai Bio.",
          "Physical kits remain valuable for practicing hands-on slide preparation and knob focusing.",
        ],
      };
    },
    getSummary() {
      return {
        version: "1.3.0",
        total_slides: slides.length,
        interactive_open_slides: openCount,
        slides_with_400x: count400x,
        slides_with_1000x: count1000x,
        total_observation_guides: guides.length,
        total_ngss_standards: ngssStandards.length,
        total_kit_comparison_guides: comparisons.length,
        categories: categoryCounts,
        supported_languages: ["en", "zh-Hans", "zh-Hant"],
        optical_reference_lenses: Object.keys(REFERENCE_OPTICS),
        mode: "standalone-local-offline",
        canonical_site: attributedUrl(`${SITE_BASE}/`, "mcp_summary"),
      };
    },
  };
}
