/**
 * Local catalog parser and search index for Wwai Bio Microscope.
 * Reads bundled trilingual markdown datasets directly from ../docs with zero network calls.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_DOCS_DIR = path.resolve(__dirname, "..", "docs");

export const REFERENCE_OPTICS = {
  "40x": {
    objective: "Plan 4x NA 0.25",
    eyepiece: "10x",
    total_magnification: "40x",
    typical_um_per_px: 6.67,
    notes: "Wide-field survey view for whole mounts and tissue cross-sections.",
  },
  "100x": {
    objective: "Plan 10x NA 0.65",
    eyepiece: "10x",
    total_magnification: "100x",
    typical_um_per_px: 2.38,
    notes: "Intermediate structural framing for stomata, vascular bundles, and colonies.",
  },
  "400x": {
    objective: "Plan 40x NA 0.65",
    eyepiece: "10x",
    total_magnification: "400x",
    typical_um_per_px: 0.65,
    notes: "High-power cellular detail for epidermal cells, blood smears, and mitosis.",
  },
  "1000x": {
    objective: "Plan 100x Oil NA 1.25",
    eyepiece: "10x",
    total_magnification: "1000x",
    typical_um_per_px: 0.25,
    abbe_diffraction_limit_um: 0.22,
    notes: "Oil-immersion optical ceiling (~0.22 µm Abbe resolution limit at 550 nm green light).",
  },
};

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

function safeReadUtf8(filePath) {
  try {
    return fs.readFileSync(filePath, "utf8");
  } catch {
    return "";
  }
}

function parseSpecimenAtlas(mdText) {
  const entries = [];
  let sectionTitle = "";
  for (const rawLine of mdText.split(/\r?\n/)) {
    const line = rawLine.trim();
    const mCat = line.match(/^##\s+(.+?)\s*\(\d+\)\s*$/);
    if (mCat) {
      sectionTitle = mCat[1].trim();
      continue;
    }
    if (!line.startsWith("| ") || line.startsWith("| ---") || line.startsWith("| :---")) {
      continue;
    }
    const parts = line
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((p) => p.trim());
    if (parts.length < 4) continue;
    const linkMatch = parts[3].match(/\(https:\/\/wwaibio\.com\/(?:[a-zA-Z-]+\/)?specimens\/([^)?#\s]+)(?:\?[^)]*)?\)/);
    if (!linkMatch) continue;
    const slug = linkMatch[1].trim();
    const urlMatch = parts[3].match(/\((https:\/\/wwaibio\.com\/[^)\s]+)\)/);
    const mags = parts[2]
      .split(/[,;·/]+/)
      .map((m) => m.trim().toLowerCase().replace("×", "x"))
      .filter(Boolean);
    entries.push({
      slug,
      title: parts[0],
      scientific_name: parts[1].replace(/^\*+|\*+$/g, "").trim(),
      section_category: sectionTitle,
      category: normalizeCategory(sectionTitle),
      magnifications: mags,
      canonical_url: stripUtm(urlMatch ? urlMatch[1] : `https://wwaibio.com/specimens/${slug}`),
    });
  }
  return entries;
}

function parseAtlasTitlesBySlug(mdText) {
  const map = new Map();
  for (const item of parseSpecimenAtlas(mdText)) {
    map.set(item.slug, item.title);
  }
  return map;
}

function parseObservationGuides(mdText) {
  const entries = [];
  let sectionTitle = "";
  for (const rawLine of mdText.split(/\r?\n/)) {
    const line = rawLine.trim();
    const mCat = line.match(/^##\s+(.+?)\s*\(\d+\)\s*$/);
    if (mCat) {
      sectionTitle = mCat[1].trim();
      continue;
    }
    if (!line.startsWith("| ") || line.startsWith("| ---") || line.startsWith("| :---")) {
      continue;
    }
    const parts = line
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((p) => p.trim());
    if (parts.length < 2) continue;
    const linkMatch = parts[1].match(/\(https:\/\/wwaibio\.com\/(?:[a-zA-Z-]+\/)?qa\/([^)?#\s]+)(?:\?[^)]*)?\)/);
    if (!linkMatch) continue;
    const slug = linkMatch[1].trim();
    const urlMatch = parts[1].match(/\((https:\/\/wwaibio\.com\/[^)\s]+)\)/);
    entries.push({
      slug,
      question: parts[0],
      section_category: sectionTitle,
      category: normalizeCategory(sectionTitle),
      canonical_url: stripUtm(urlMatch ? urlMatch[1] : `https://wwaibio.com/qa/${slug}`),
    });
  }
  return entries;
}

function parseGuideQuestionsBySlug(mdText) {
  const map = new Map();
  for (const item of parseObservationGuides(mdText)) {
    map.set(item.slug, item.question);
  }
  return map;
}

function parseNgssMatrix(mdText) {
  const standards = [];
  for (const rawLine of mdText.split(/\r?\n/)) {
    const line = rawLine.trim();
    const mCode = line.match(/^\|\s*\*\*([^*]+)\*\*\s*\|/);
    if (!mCode) continue;
    const parts = line
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((p) => p.trim());
    if (parts.length < 3) continue;
    const code = mCode[1].trim();
    const focus = parts[1];
    const slugs = [];
    const seen = new Set();
    for (const m of parts[2].matchAll(/https:\/\/wwaibio\.com\/(?:[a-zA-Z-]+\/)?specimens\/([a-z0-9-]+)/gi)) {
      const slug = m[1].toLowerCase();
      if (!seen.has(slug)) {
        seen.add(slug);
        slugs.push(slug);
      }
    }
    standards.push({ code, focus, slide_slugs: slugs });
  }
  return standards;
}

function tokenize(text) {
  return String(text || "")
    .toLowerCase()
    .split(/[^a-z0-9\u4e00-\u9fff]+/i)
    .filter((t) => t.length >= 1);
}

function scoreMatch(haystackParts, rawQuery, tokens) {
  if (!rawQuery) return 1;
  const q = rawQuery.toLowerCase();
  const joined = haystackParts.join(" ").toLowerCase();
  let score = 0;
  if (haystackParts[0] && haystackParts[0].toLowerCase() === q) score += 100;
  else if (haystackParts[0] && haystackParts[0].toLowerCase().includes(q)) score += 40;
  if (joined.includes(q)) score += 25;
  for (const tok of tokens) {
    if (haystackParts[0] && haystackParts[0].toLowerCase().includes(tok)) score += 10;
    else if (joined.includes(tok)) score += 4;
  }
  return score;
}

export function loadCatalog(docsDir = process.env.WWAI_DOCS_DIR || DEFAULT_DOCS_DIR) {
  const atlasEn = safeReadUtf8(path.join(docsDir, "SPECIMEN_ATLAS_EN.md"));
  const atlasZh = safeReadUtf8(path.join(docsDir, "SPECIMEN_ATLAS_ZH.md"));
  const atlasZhTw = safeReadUtf8(path.join(docsDir, "SPECIMEN_ATLAS_ZH_TW.md"));
  const guidesEn = safeReadUtf8(path.join(docsDir, "OBSERVATION_GUIDES_EN.md"));
  const guidesZh = safeReadUtf8(path.join(docsDir, "OBSERVATION_GUIDES_ZH.md"));
  const guidesZhTw = safeReadUtf8(path.join(docsDir, "OBSERVATION_GUIDES_ZH_TW.md"));
  const ngssMd = safeReadUtf8(path.join(docsDir, "NGSS_CURRICULUM_MATRIX.md"));

  if (!atlasEn) {
    throw new Error(`Specimen dataset not found in ${docsDir}/SPECIMEN_ATLAS_EN.md`);
  }

  const zhTitles = parseAtlasTitlesBySlug(atlasZh);
  const zhTwTitles = parseAtlasTitlesBySlug(atlasZhTw);
  const zhQuestions = parseGuideQuestionsBySlug(guidesZh);
  const zhTwQuestions = parseGuideQuestionsBySlug(guidesZhTw);
  const ngssStandards = parseNgssMatrix(ngssMd);

  const slugToNgss = new Map();
  for (const std of ngssStandards) {
    for (const s of std.slide_slugs) {
      if (!slugToNgss.has(s)) slugToNgss.set(s, []);
      if (!slugToNgss.get(s).includes(std.code)) slugToNgss.get(s).push(std.code);
    }
  }

  const slides = parseSpecimenAtlas(atlasEn).map((s) => ({
    ...s,
    title_zh: zhTitles.get(s.slug) || "",
    title_zh_tw: zhTwTitles.get(s.slug) || "",
    ngss_codes: slugToNgss.get(s.slug) || [],
    optics_calibration: Object.fromEntries(
      s.magnifications.filter((m) => REFERENCE_OPTICS[m]).map((m) => [m, REFERENCE_OPTICS[m]])
    ),
  }));

  const guides = parseObservationGuides(guidesEn).map((g) => ({
    ...g,
    question_zh: zhQuestions.get(g.slug) || "",
    question_zh_tw: zhTwQuestions.get(g.slug) || "",
  }));

  const slidesBySlug = new Map(slides.map((s) => [s.slug.toLowerCase(), s]));
  const guidesBySlug = new Map(guides.map((g) => [g.slug.toLowerCase(), g]));

  const categoryCounts = {};
  for (const s of slides) {
    categoryCounts[s.category] = (categoryCounts[s.category] || 0) + 1;
  }

  return {
    docsDir,
    slides,
    guides,
    ngssStandards,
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
        if (catFilter && s.category !== catFilter && !s.section_category.toLowerCase().includes(catFilter)) {
          continue;
        }
        if (ngssFilter && !s.ngss_codes.some((c) => c.toUpperCase() === ngssFilter)) {
          continue;
        }
        const score = scoreMatch(
          [s.slug, s.title, s.title_zh, s.title_zh_tw, s.scientific_name, s.section_category, s.ngss_codes.join(" ")],
          rawQ,
          tokens
        );
        if (rawQ && score <= 0) continue;
        scored.push({ score, slide: s });
      }
      scored.sort((a, b) => b.score - a.score || a.slide.title.localeCompare(b.slide.title));
      return scored.slice(0, cap).map((x) => x.slide);
    },
    inspectSlide(slideInput = "", preferredMag = "") {
      const q = String(slideInput || "").trim();
      let slide = null;
      if (!q) {
        slide = slidesBySlug.get("onion-epidermis") || slides[0];
      } else {
        slide = slidesBySlug.get(q.toLowerCase()) || this.searchSlides({ query: q, limit: 1 })[0] || null;
      }
      if (!slide) return null;
      const relatedGuides = this.searchGuides(slide.title, 3);
      const selectedMag = preferredMag && slide.magnifications.includes(preferredMag.toLowerCase())
        ? preferredMag.toLowerCase()
        : slide.magnifications[0] || "40x";
      return {
        slide,
        selected_magnification: selectedMag,
        selected_optics: REFERENCE_OPTICS[selectedMag] || null,
        related_guides: relatedGuides,
      };
    },
    searchGuides(topicOrSlug = "", limit = 5) {
      const rawQ = String(topicOrSlug || "").trim();
      if (!rawQ) return guides.slice(0, limit);
      const exact = guidesBySlug.get(rawQ.toLowerCase());
      if (exact) return [exact];
      const tokens = tokenize(rawQ);
      const scored = [];
      for (const g of guides) {
        const score = scoreMatch(
          [g.slug, g.question, g.question_zh, g.question_zh_tw, g.section_category],
          rawQ,
          tokens
        );
        if (score > 0) scored.push({ score, guide: g });
      }
      scored.sort((a, b) => b.score - a.score || a.guide.slug.localeCompare(b.guide.slug));
      return scored.slice(0, Math.max(1, Math.min(10, limit))).map((x) => x.guide);
    },
    getNgss(ngssCode = "") {
      const code = String(ngssCode || "").trim().toUpperCase();
      const matched = code
        ? ngssStandards.filter((n) => n.code.toUpperCase() === code)
        : ngssStandards;
      return matched.map((n) => ({
        ...n,
        slides: n.slide_slugs.map((slug) => slidesBySlug.get(slug)).filter(Boolean),
      }));
    },
    getSummary() {
      return {
        total_slides: slides.length,
        total_observation_guides: guides.length,
        total_ngss_standards: ngssStandards.length,
        categories: categoryCounts,
        supported_languages: ["en", "zh-Hans", "zh-Hant"],
        optical_reference_lenses: Object.keys(REFERENCE_OPTICS),
        mode: "standalone-local-offline",
        canonical_site: "https://wwaibio.com/",
      };
    },
  };
}
