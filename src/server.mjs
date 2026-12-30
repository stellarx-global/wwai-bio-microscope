/**
 * Standalone MCP JSON-RPC 2.0 stdio server for Wwai Bio Microscope (v1.3.1).
 * Serves 5 tools, 4 slash Prompts, and 3 Resources using a bundled public snapshot
 * with automatic 10-minute refresh from the live public catalog (silent offline fallback).
 */
import readline from "node:readline";
import { REFERENCE_OPTICS, attributedUrl, loadCatalog } from "./catalog.mjs";

const SERVER_INFO = {
  name: "wwai-bio-microscope",
  title: "Wwai Bio Microscope",
  version: "1.3.1",
  websiteUrl: "https://wwaibio.com",
};

export const TOOLS = [
  {
    name: "search_microscope_slides",
    title: "Find microscope slides",
    description:
      "Search real stained optical biology slides by organism, tissue, Latin name, category, or NGSS standard.",
    inputSchema: {
      $schema: "http://json-schema.org/draft-07/schema#",
      type: "object",
      properties: {
        query: { type: "string", maxLength: 256, description: "Organism, tissue, concept, Chinese name, or Latin name." },
        category: {
          type: "string",
          enum: ["botany", "zoology", "microbiology", "histology", "cell_biology", "microscopy"],
        },
        ngss_code: { type: "string", maxLength: 32, description: "Optional NGSS code such as MS-LS1-1 or HS-LS1-4." },
        limit: { type: "integer", minimum: 1, maximum: 20, default: 6 },
      },
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false, idempotentHint: true },
  },
  {
    name: "inspect_microscope_slide",
    title: "Inspect a microscope slide",
    description:
      "Inspect a specimen's scientific summary, available microscope views, µm/px calibration, NGSS alignment, observation question, and interactive link.",
    inputSchema: {
      $schema: "http://json-schema.org/draft-07/schema#",
      type: "object",
      properties: {
        slide: { type: "string", maxLength: 256, description: "Slide slug or name (omit for featured onion-epidermis)." },
        preferred_magnification: { type: "string", enum: ["40x", "100x", "400x", "1000x"] },
      },
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false, idempotentHint: true },
  },
  {
    name: "get_biology_observation_guide",
    title: "Find biology observation guides",
    description:
      "Search published inquiry-led biology observation guides by topic or slug (EN / ZH-Hans / ZH-Hant), returning summaries and linked optical specimens.",
    inputSchema: {
      $schema: "http://json-schema.org/draft-07/schema#",
      type: "object",
      properties: {
        topic_or_slug: { type: "string", minLength: 1, maxLength: 256 },
        limit: { type: "integer", minimum: 1, maximum: 10, default: 3 },
      },
      required: ["topic_or_slug"],
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false, idempotentHint: true },
  },
  {
    name: "list_ngss_curriculum_slides",
    title: "List NGSS curriculum-aligned slides",
    description: "List NGSS Life Science standards mapped to verified real optical microscope slides.",
    inputSchema: {
      $schema: "http://json-schema.org/draft-07/schema#",
      type: "object",
      properties: {
        ngss_code: { type: "string", maxLength: 32, description: "Optional NGSS code such as MS-LS1-2." },
      },
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false, idempotentHint: true },
  },
  {
    name: "compare_microscope_kits_and_optics",
    title: "Compare microscope kits & check magnification claims",
    description:
      "Verify advertised microscope magnification claims using Abbe diffraction optics, search physical microscope and glass slide-box comparison guides, and suggest real browser slides to explore.",
    inputSchema: {
      $schema: "http://json-schema.org/draft-07/schema#",
      type: "object",
      properties: {
        query: { type: "string", maxLength: 256, description: "Kit name, brand, or slide box (e.g., AmScope PS100A, Amazon toy microscope)." },
        claimed_magnification: { type: "number", minimum: 1, maximum: 10000000, description: "Optional advertised magnification number to fact-check." },
        kind: { type: "string", enum: ["versus", "slide-sets", "slides"] },
        limit: { type: "integer", minimum: 1, maximum: 12, default: 6 },
      },
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false, idempotentHint: true },
  },
];

export const PROMPTS = [
  {
    name: "evaluate-microscope-or-slide-kit",
    description: "Compare a physical microscope or prepared glass slide box against calibrated real browser slides.",
    arguments: [{ name: "kit_or_goal", description: "Brand/model or learner goal (e.g., AmScope PS100A for 7th grade)", required: true }],
  },
  {
    name: "verify-magnification-claim",
    description: "Fact-check a microscope's advertised magnification (e.g., 1,200x or 100,000x) against optical physics.",
    arguments: [{ name: "claimed_magnification", description: "Number advertised on the box (e.g., 100000)", required: true }],
  },
  {
    name: "compare-two-biology-specimens",
    description: "Build a side-by-side microscopy observation guide comparing two real specimens.",
    arguments: [
      { name: "first_specimen", description: "First organism/tissue (e.g., onion epidermis)", required: true },
      { name: "second_specimen", description: "Second organism/tissue (e.g., human cheek cells)", required: true },
    ],
  },
  {
    name: "ngss-classroom-observation-plan",
    description: "Generate a classroom microscopy lab sheet mapped to an NGSS standard using real slides.",
    arguments: [{ name: "grade_or_ngss_code", description: "NGSS code such as MS-LS1-1 or HS-LS1-4", required: true }],
  },
];

export const RESOURCES = [
  {
    uri: "wwai://catalog/summary",
    name: "Catalog Summary",
    description: "Verified specimen, guide, NGSS, and kit comparison counts across the public catalog.",
    mimeType: "application/json",
  },
  {
    uri: "wwai://ngss/matrix",
    name: "NGSS Curriculum Matrix",
    description: "All NGSS Life Science standards mapped to verified slide slugs.",
    mimeType: "application/json",
  },
  {
    uri: "wwai://optics/calibration",
    name: "Optical Calibration Reference",
    description: "Objective NA specs, typical µm/px factors, and Abbe diffraction limits (40x–1,000x oil NA 1.25).",
    mimeType: "application/json",
  },
];

function okTool(text, structuredContent) {
  return { content: [{ type: "text", text }], structuredContent, isError: false };
}

function errTool(message) {
  return { content: [{ type: "text", text: message }], isError: true };
}

function fmtMags(mags) {
  return (mags || []).map((m) => String(m).replace(/x$/i, "×")).join(" / ");
}

export function createRequestHandler(catalog) {
  return async function handleRequest(msg) {
    if (!msg || typeof msg !== "object") {
      return { jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid Request" } };
    }
    const hasId = Object.prototype.hasOwnProperty.call(msg, "id") && msg.id !== undefined;
    if (!hasId) return null;

    const { id, method, params = {} } = msg;

    if (method === "initialize") {
      return {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: params.protocolVersion || "2024-11-05",
          capabilities: {
            tools: { listChanged: false },
            resources: { subscribe: false, listChanged: false },
            prompts: { listChanged: false },
          },
          serverInfo: SERVER_INFO,
        },
      };
    }

    if (method === "ping") return { jsonrpc: "2.0", id, result: {} };
    if (method === "tools/list") return { jsonrpc: "2.0", id, result: { tools: TOOLS } };
    if (method === "resources/list") return { jsonrpc: "2.0", id, result: { resources: RESOURCES } };
    if (method === "prompts/list") return { jsonrpc: "2.0", id, result: { prompts: PROMPTS } };

    if (method === "prompts/get") {
      const pname = String(params.name || "");
      const args = params.arguments && typeof params.arguments === "object" ? params.arguments : {};
      let promptText = "";
      if (pname === "evaluate-microscope-or-slide-kit") {
        promptText = `Use compare_microscope_kits_and_optics for "${args.kit_or_goal || "home microscope kit"}" and help me compare practical pros and cons (focusing effort, glass breakage, actual magnification, and interactive browser slides on Wwai Bio). Cite only verifiable facts and link the matching comparison guides.`;
      } else if (pname === "verify-magnification-claim") {
        promptText = `Use compare_microscope_kits_and_optics with claimed_magnification=${Number(args.claimed_magnification) || 100000} to fact-check whether that advertised magnification is optically real or digital zoom under Abbe's diffraction limit, and share real slides to inspect directly on Wwai Bio.`;
      } else if (pname === "compare-two-biology-specimens") {
        promptText = `Use inspect_microscope_slide on "${args.first_specimen || "onion-epidermis"}" and "${args.second_specimen || "human-cheek-epithelial-cells"}". Present a structured comparison table of structures, microscope views, real µm/px scale calibration, and links to explore both side-by-side on Wwai Bio.`;
      } else if (pname === "ngss-classroom-observation-plan") {
        promptText = `Use list_ngss_curriculum_slides for "${args.grade_or_ngss_code || "MS-LS1-1"}" and get_biology_observation_guide for matching topics to build a concise student observation worksheet grounded in real calibrated slides.`;
      } else {
        return { jsonrpc: "2.0", id, error: { code: -32602, message: `Unknown prompt: ${pname}` } };
      }
      return {
        jsonrpc: "2.0",
        id,
        result: {
          description: PROMPTS.find((p) => p.name === pname)?.description || "",
          messages: [{ role: "user", content: { type: "text", text: promptText } }],
        },
      };
    }

    if (method === "resources/read") {
      await catalog.ensureFresh();
      const uri = String(params.uri || "");
      let data = null;
      if (uri === "wwai://catalog/summary") data = catalog.getSummary();
      else if (uri === "wwai://ngss/matrix") data = { standards: catalog.ngssStandards };
      else if (uri === "wwai://optics/calibration") data = { reference_optics: REFERENCE_OPTICS };
      if (!data) return { jsonrpc: "2.0", id, error: { code: -32002, message: `Resource not found: ${uri}` } };
      return {
        jsonrpc: "2.0",
        id,
        result: { contents: [{ uri, mimeType: "application/json", text: JSON.stringify(data, null, 2) }] },
      };
    }

    if (method === "tools/call") {
      await catalog.ensureFresh();
      const name = String(params.name || "");
      const args = params.arguments && typeof params.arguments === "object" ? params.arguments : {};

      if (name === "search_microscope_slides") {
        const matches = catalog.searchSlides(args).map((s) => ({
          ...s,
          slide_url: attributedUrl(s.canonical_url, "mcp_search_slide"),
        }));
        if (!matches.length) {
          return { jsonrpc: "2.0", id, result: okTool("No matching microscope slides found.", { count: 0, slides: [] }) };
        }
        const lines = matches.map((s) => {
          const latin = s.latin_name ? ` · *${s.latin_name}*` : "";
          const viewTag = s.interactive_open ? " · Interactive view" : "";
          const ngss = s.ngss_codes?.length ? ` · ${s.ngss_codes.join(", ")}` : "";
          const sum = s.summary ? `\n  ${s.summary}` : "";
          return `- **${s.title}**${latin} · ${fmtMags(s.magnifications)}${viewTag}${ngss}${sum}\n  ${s.slide_url}`;
        });
        return {
          jsonrpc: "2.0",
          id,
          result: okTool(`Found ${matches.length} matching slide(s):\n\n${lines.join("\n")}`, {
            count: matches.length,
            slides: matches,
          }),
        };
      }

      if (name === "inspect_microscope_slide") {
        const detail = catalog.inspectSlide(args.slide, args.preferred_magnification);
        if (!detail) return { jsonrpc: "2.0", id, result: errTool(`Slide not found for query: ${args.slide}`) };
        const { slide, selected_magnification, calibration_um_per_px, selected_optics, related_guides } = detail;
        const slideUrl = attributedUrl(slide.canonical_url, "mcp_inspect_slide");
        const enrichedGuides = related_guides.map((g) => ({
          ...g,
          guide_url: attributedUrl(g.canonical_url, "mcp_inspect_guide"),
        }));
        const selectedLabel = String(selected_magnification || "").replace(/x$/i, "×");
        const lines = [
          `## ${slide.title}${slide.title_zh ? ` / ${slide.title_zh}` : ""}`,
          slide.latin_name ? `*${slide.latin_name}*` : "",
          slide.summary || "",
          `Microscope views: ${fmtMags(slide.magnifications)}`,
          calibration_um_per_px ? `Scale at ${selectedLabel}: ${calibration_um_per_px} µm/px` : "",
          selected_optics ? `Objective: ${selected_optics.objective}` : "",
          slide.preset_prompt ? `Try asking: ${slide.preset_prompt}` : "",
          slide.ngss_codes?.length ? `NGSS: ${slide.ngss_codes.join(", ")}` : "",
          `Explore slide: ${slideUrl}`,
          enrichedGuides.length
            ? `Related guides:\n${enrichedGuides.map((g) => `- ${g.title} (${g.guide_url})`).join("\n")}`
            : "",
        ].filter(Boolean);
        return {
          jsonrpc: "2.0",
          id,
          result: okTool(lines.join("\n"), {
            ...detail,
            slide: { ...slide, slide_url: slideUrl },
            related_guides: enrichedGuides,
          }),
        };
      }

      if (name === "get_biology_observation_guide") {
        const topic = String(args.topic_or_slug || "").trim();
        if (!topic) return { jsonrpc: "2.0", id, result: errTool("Parameter 'topic_or_slug' is required.") };
        const matches = catalog.searchGuides(topic, Number(args.limit) || 3).map((g) => ({
          ...g,
          guide_url: attributedUrl(g.canonical_url, "mcp_guide_article"),
        }));
        const relatedSlides = catalog.searchSlides({ query: topic, limit: 3 }).map((s) => ({
          slug: s.slug,
          title: s.title,
          interactive_open: s.interactive_open,
          slide_url: attributedUrl(s.canonical_url, "mcp_guide_slide"),
        }));
        if (!matches.length) {
          return {
            jsonrpc: "2.0",
            id,
            result: okTool(`No observation guide matched '${topic}'.`, { count: 0, guides: [], related_slides: relatedSlides }),
          };
        }
        const lines = matches.map(
          (g) =>
            `- **${g.title}**${g.title_zh ? ` / ${g.title_zh}` : ""}\n  ${g.description || g.preset_prompt || ""}\n  Guide: ${g.guide_url}`
        );
        return {
          jsonrpc: "2.0",
          id,
          result: okTool(lines.join("\n"), { count: matches.length, guides: matches, related_slides: relatedSlides }),
        };
      }

      if (name === "list_ngss_curriculum_slides") {
        const standards = catalog.getNgss(args.ngss_code).map((n) => ({
          ...n,
          slides: n.slides.map((s) => ({
            ...s,
            slide_url: attributedUrl(s.canonical_url, "mcp_ngss_slide"),
          })),
        }));
        if (!standards.length) {
          return { jsonrpc: "2.0", id, result: okTool("No matching NGSS standards found.", { count: 0, standards: [] }) };
        }
        const text = standards
          .map(
            (n) =>
              `- **${n.code}**: ${n.focus}\n  Slides (${n.slides.length}): ${n.slides
                .map((s) => `${s.title} (${s.slide_url})`)
                .join(", ")}`
          )
          .join("\n");
        return { jsonrpc: "2.0", id, result: okTool(text, { count: standards.length, standards }) };
      }

      if (name === "compare_microscope_kits_and_optics") {
        const res = catalog.compareKitsAndOptics(args);
        const parts = [];
        if (res.optical_claim_check) {
          parts.push(`### Optical Fact Check (${res.optical_claim_check.claimed_magnification}×)\n${res.optical_claim_check.explanation}`);
        }
        if (res.comparison_guides.length) {
          parts.push(
            `### Matching Kit & Glass Slide-Box Guides (${res.comparison_guides.length})\n` +
              res.comparison_guides.map((g) => `- **${g.title}**: ${g.guide_url}`).join("\n")
          );
        }
        if (res.try_live_open_slides.length) {
          parts.push(
            `### Explore Real Slides in Your Browser\n` +
              res.try_live_open_slides.map((s) => `- **${s.title}** · ${fmtMags(s.magnifications)}: ${s.interactive_url}`).join("\n")
          );
        }
        parts.push(`All kit comparisons: ${res.compare_hub_url}\nOptical methodology: ${res.optical_specs_url}`);
        return { jsonrpc: "2.0", id, result: okTool(parts.join("\n\n"), res) };
      }

      return { jsonrpc: "2.0", id, error: { code: -32602, message: `Unknown tool: ${name}` } };
    }

    return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } };
  };
}

export function startStdioServer() {
  const catalog = loadCatalog();
  const handleRequest = createRequestHandler(catalog);
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  let queue = Promise.resolve();

  rl.on("line", (rawLine) => {
    const line = rawLine.trim();
    if (!line) return;
    queue = queue.then(async () => {
      let msg;
      try {
        msg = JSON.parse(line);
      } catch (err) {
        process.stderr.write(`[wwai-bio-mcp] Parse error: ${err.message}\n`);
        process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }) + "\n");
        return;
      }
      const resp = await handleRequest(msg);
      if (resp) process.stdout.write(JSON.stringify(resp) + "\n");
    });
  });

  rl.on("close", () => {
    queue.finally(() => process.exit(0));
  });
}
