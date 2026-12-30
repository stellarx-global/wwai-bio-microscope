/**
 * Standalone offline-capable MCP JSON-RPC 2.0 stdio server for Wwai Bio Microscope.
 * Serves 4 tools and 3 resources directly from the bundled trilingual optical dataset (../docs).
 * Zero external network calls and zero third-party runtime dependencies.
 */
import readline from "node:readline";
import { REFERENCE_OPTICS, loadCatalog } from "./catalog.mjs";

const SERVER_INFO = {
  name: "wwai-bio-microscope",
  title: "Wwai Bio Microscope (Standalone Local)",
  version: "1.2.0",
  websiteUrl: "https://wwaibio.com",
};

export const TOOLS = [
  {
    name: "search_microscope_slides",
    title: "Find microscope slides",
    description:
      "Search the bundled Wwai Bio optical slide catalog (212 real stained slides) by organism, tissue, scientific name, category, or NGSS standard. Runs completely offline.",
    inputSchema: {
      $schema: "http://json-schema.org/draft-07/schema#",
      type: "object",
      properties: {
        query: { type: "string", maxLength: 256, description: "Search text (English, Simplified/Traditional Chinese, or Latin name)." },
        category: {
          type: "string",
          enum: ["botany", "zoology", "microbiology", "histology", "cell_biology", "microscopy"],
          description: "Optional biological category filter.",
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
      "Return calibrated optical metadata, objective lens reference specs (40x–1,000x oil NA 1.25), trilingual titles, NGSS standards, and related inquiry guides for a specimen.",
    inputSchema: {
      $schema: "http://json-schema.org/draft-07/schema#",
      type: "object",
      properties: {
        slide: { type: "string", maxLength: 256, description: "Slide slug or name (omit for featured onion-epidermis view)." },
        preferred_magnification: { type: "string", enum: ["40x", "100x", "400x", "1000x"] },
      },
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false, idempotentHint: true },
  },
  {
    name: "get_biology_observation_guide",
    title: "Find biology observation guides",
    description:
      "Look up published Wwai Bio inquiry-led observation guides (212 articles in EN / ZH-Hans / ZH-Hant) by slug or biological topic, linked to canonical web walkthroughs.",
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
    description:
      "List NGSS Life Science curriculum standards mapped to verified optical microscope specimens from the bundled dataset.",
    inputSchema: {
      $schema: "http://json-schema.org/draft-07/schema#",
      type: "object",
      properties: {
        ngss_code: { type: "string", maxLength: 32, description: "Optional specific NGSS code such as MS-LS1-2." },
      },
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false, idempotentHint: true },
  },
];

export const RESOURCES = [
  {
    uri: "wwai://catalog/summary",
    name: "Catalog Summary",
    description: "Counts, categories, and supported languages of the bundled optical biology slide catalog.",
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
    description: "Reference objective NA values, µm/px factors, and Abbe diffraction limits (40x–1,000x oil NA 1.25).",
    mimeType: "application/json",
  },
];

function formatTextResult(text, structuredContent) {
  return {
    content: [{ type: "text", text }],
    structuredContent,
    isError: false,
  };
}

function formatErrorResult(message) {
  return {
    content: [{ type: "text", text: message }],
    isError: true,
  };
}

export function createRequestHandler(catalog) {
  return function handleRequest(msg) {
    if (!msg || typeof msg !== "object") {
      return { jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid Request" } };
    }
    const hasId = Object.prototype.hasOwnProperty.call(msg, "id") && msg.id !== undefined;
    if (!hasId) {
      return null;
    }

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
          },
          serverInfo: SERVER_INFO,
        },
      };
    }

    if (method === "ping") {
      return { jsonrpc: "2.0", id, result: {} };
    }

    if (method === "tools/list") {
      return { jsonrpc: "2.0", id, result: { tools: TOOLS } };
    }

    if (method === "resources/list") {
      return { jsonrpc: "2.0", id, result: { resources: RESOURCES } };
    }

    if (method === "resources/read") {
      const uri = String(params.uri || "");
      let data = null;
      if (uri === "wwai://catalog/summary") data = catalog.getSummary();
      else if (uri === "wwai://ngss/matrix") data = { standards: catalog.ngssStandards };
      else if (uri === "wwai://optics/calibration") data = { reference_optics: REFERENCE_OPTICS };
      if (!data) {
        return { jsonrpc: "2.0", id, error: { code: -32002, message: `Resource not found: ${uri}` } };
      }
      return {
        jsonrpc: "2.0",
        id,
        result: {
          contents: [{ uri, mimeType: "application/json", text: JSON.stringify(data, null, 2) }],
        },
      };
    }

    if (method === "tools/call") {
      const name = String(params.name || "");
      const args = params.arguments && typeof params.arguments === "object" ? params.arguments : {};

      if (name === "search_microscope_slides") {
        const matches = catalog.searchSlides(args);
        if (!matches.length) {
          return {
            jsonrpc: "2.0",
            id,
            result: formatTextResult("No matching microscope slides found.", { count: 0, slides: [] }),
          };
        }
        const lines = matches.map(
          (s) =>
            `- **${s.title}** (*${s.scientific_name}*) [${s.magnifications.join(", ")}]${s.ngss_codes.length ? ` · NGSS: ${s.ngss_codes.join(", ")}` : ""}\n  ${s.canonical_url}`
        );
        return {
          jsonrpc: "2.0",
          id,
          result: formatTextResult(
            `Found ${matches.length} calibrated optical slide(s):\n\n${lines.join("\n")}`,
            { count: matches.length, slides: matches }
          ),
        };
      }

      if (name === "inspect_microscope_slide") {
        const detail = catalog.inspectSlide(args.slide, args.preferred_magnification);
        if (!detail) {
          return {
            jsonrpc: "2.0",
            id,
            result: formatErrorResult(`Slide not found for query: ${args.slide}`),
          };
        }
        const { slide, selected_magnification, selected_optics, related_guides } = detail;
        const text = [
          `## ${slide.title}${slide.title_zh ? ` / ${slide.title_zh}` : ""}`,
          `Scientific name: *${slide.scientific_name}*`,
          `Category: ${slide.section_category} (${slide.category})`,
          `Available magnifications: ${slide.magnifications.join(", ")} (selected: ${selected_magnification})`,
          selected_optics
            ? `Reference optics: ${selected_optics.objective}, ~${selected_optics.typical_um_per_px} µm/px`
            : "",
          slide.ngss_codes.length ? `NGSS standards: ${slide.ngss_codes.join(", ")}` : "",
          `Interactive web slide: ${slide.canonical_url}`,
          related_guides.length
            ? `Related guides:\n${related_guides.map((g) => `- ${g.question} (${g.canonical_url})`).join("\n")}`
            : "",
        ]
          .filter(Boolean)
          .join("\n");
        return {
          jsonrpc: "2.0",
          id,
          result: formatTextResult(text, detail),
        };
      }

      if (name === "get_biology_observation_guide") {
        const topic = String(args.topic_or_slug || "").trim();
        if (!topic) {
          return {
            jsonrpc: "2.0",
            id,
            result: formatErrorResult("Parameter 'topic_or_slug' is required."),
          };
        }
        const matches = catalog.searchGuides(topic, Number(args.limit) || 3);
        const relatedSlides = catalog.searchSlides({ query: topic, limit: 3 });
        if (!matches.length) {
          return {
            jsonrpc: "2.0",
            id,
            result: formatTextResult(`No observation guide matched '${topic}'.`, {
              count: 0,
              guides: [],
              related_slides: relatedSlides,
            }),
          };
        }
        const text = matches
          .map(
            (g) =>
              `- **${g.question}**${g.question_zh ? ` / ${g.question_zh}` : ""}\n  Guide: ${g.canonical_url}`
          )
          .join("\n");
        return {
          jsonrpc: "2.0",
          id,
          result: formatTextResult(text, { count: matches.length, guides: matches, related_slides: relatedSlides }),
        };
      }

      if (name === "list_ngss_curriculum_slides") {
        const standards = catalog.getNgss(args.ngss_code);
        if (!standards.length) {
          return {
            jsonrpc: "2.0",
            id,
            result: formatTextResult("No matching NGSS curriculum standards found.", { count: 0, standards: [] }),
          };
        }
        const text = standards
          .map(
            (n) =>
              `- **${n.code}**: ${n.focus}\n  Slides (${n.slides.length}): ${n.slides.map((s) => `${s.title} (${s.slug})`).join(", ")}`
          )
          .join("\n");
        return {
          jsonrpc: "2.0",
          id,
          result: formatTextResult(text, { count: standards.length, standards }),
        };
      }

      return { jsonrpc: "2.0", id, error: { code: -32602, message: `Unknown tool: ${name}` } };
    }

    return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } };
  };
}

export function startStdioServer(docsDir) {
  const catalog = loadCatalog(docsDir);
  const handleRequest = createRequestHandler(catalog);

  const rl = readline.createInterface({
    input: process.stdin,
    crlfDelay: Infinity,
  });

  rl.on("line", (rawLine) => {
    const line = rawLine.trim();
    if (!line) return;
    let msg;
    try {
      msg = JSON.parse(line);
    } catch (err) {
      process.stderr.write(`[wwai-bio-mcp] Parse error: ${err.message}\n`);
      process.stdout.write(
        JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }) + "\n"
      );
      return;
    }
    const resp = handleRequest(msg);
    if (resp) {
      process.stdout.write(JSON.stringify(resp) + "\n");
    }
  });

  rl.on("close", () => {
    process.exit(0);
  });
}
