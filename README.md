<div align="center">

# Wwai Bio Microscope: Real Optical Biology Slides & AI MCP Server

**[ Technical & NGSS Docs ](https://stellarx-global.github.io/wwai-bio-microscope/)** · **[ Official Website ](https://wwaibio.com/?utm_source=github&utm_medium=readme_en&utm_campaign=mcp_repo)** · **[ Specimen Collection ](https://wwaibio.com/specimens?utm_source=github&utm_medium=readme_en&utm_campaign=mcp_repo)** · **[ Biology Q&A ](https://wwaibio.com/qa?utm_source=github&utm_medium=readme_en&utm_campaign=mcp_repo)** · **[ Android App ](https://play.google.com/store/apps/details?id=com.stellarx.wwai&hl=en)** · **[ iOS App ](https://apps.apple.com/us/app/wwai/id6800639725)** · **[ Architecture ](ARCHITECTURE.md)** · **[ Security ](SECURITY.md)**

[English](README.md) | [简体中文](README_ZH.md) | [繁體中文](README_ZH_TW.md) | [日本語](README_JA.md) | [한국어](README_KO.md) | [Deutsch](README_DE.md) | [Español](README_ES.md) | [Português](README_PT.md) | [Tiếng Việt](README_VI.md) | [Bahasa Indonesia](README_ID.md) | [ภาษาไทย](README_TH.md)

[![Add to Claude](https://img.shields.io/badge/Add_to-Claude-D97757?logo=claude&logoColor=white)](https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Wwai%20Bio%20Microscope&connectorUrl=https%3A%2F%2Fmcp.wwaibio.com%2Fmcp) [![stellarx-global/wwai-bio-microscope MCP server](https://glama.ai/mcp/servers/stellarx-global/wwai-bio-microscope/badges/score.svg)](https://glama.ai/mcp/servers/stellarx-global/wwai-bio-microscope) [![Official MCP Registry](https://img.shields.io/badge/MCP_Registry-com.wwaibio%2Fmicroscope-2563EB)](https://registry.modelcontextprotocol.io/v0/servers?search=wwaibio)

</div>

---

**Wwai Bio Microscope** brings **212 real optical biology microscope slides** with calibrated micron (`µm`) scale bars, NGSS life science standard alignment, and **212 structured observation guides** directly to browsers, mobile apps, and AI agents (ChatGPT, Claude, Google Antigravity, Gemini CLI, and VS Code `@mcp`) — with zero AI-synthesized cell imagery.

![Wwai Bio Microscope interactive viewer showing calibrated onion epidermis slide and micron scale bar](./assets/showcase-2-interactive-viewer.png)

## Cross-Platform Ecosystem (Web · Android · iOS · AI Agents)

Explore the same verified specimen catalog seamlessly across web browsers, mobile apps, and AI assistants:

| Platform | Access Link | Best For |
| :--- | :--- | :--- |
| **Web Digital Microscope** | [wwaibio.com](https://wwaibio.com/?utm_source=github&utm_medium=readme_en&utm_campaign=mcp_repo) | Gigapixel browser pan/zoom, calibrated scale bars & 212 Q&A guides |
| **Android App (Google Play)** | [Google Play · `com.stellarx.wwai`](https://play.google.com/store/apps/details?id=com.stellarx.wwai&hl=en) | Mobile biology lab exploration, touch zoom & classroom review |
| **iOS App (App Store)** | [App Store · `id6800639725`](https://apps.apple.com/us/app/wwai/id6800639725) | iPhone & iPad microscopy companion with crisp optical slide viewing |
| **Remote MCP Server** | `https://mcp.wwaibio.com/mcp` | Public read-only Streamable HTTP (`com.wwaibio/microscope`) |

![NGSS MS-LS1-2 search results returned live by mcp.wwaibio.com/mcp](./assets/showcase-1-ngss-search.png)

## Connect to AI Agents in 1 Step

| Surface | Setup |
| :--- | :--- |
| **Remote MCP Endpoint** | `https://mcp.wwaibio.com/mcp` *(Streamable HTTP · Auth: `None`)* |
| **Official MCP Registry / VS Code `@mcp`** | `com.wwaibio/microscope` |
| **ChatGPT Plugin Directory** | Add remote MCP `https://mcp.wwaibio.com/mcp` *(Auth: `None`)* |
| **Claude Connectors** | Add custom connector `https://mcp.wwaibio.com/mcp` *(Auth: `None`)* |
| **Gemini CLI** | `gemini extensions install https://github.com/stellarx-global/wwai-bio-microscope` |
| **Google Antigravity** | `agy plugin install wwai-bio-microscope@antigravity-plugins-partners` |

```json
{
  "mcpServers": {
    "wwai-bio": {
      "type": "streamable-http",
      "url": "https://mcp.wwaibio.com/mcp"
    }
  }
}
```

## MCP Tools (Read-Only)

| Tool | Read-Only | Description |
| :--- | :---: | :--- |
| `search_microscope_slides` | Yes | Search by keyword, scientific name, category, or NGSS code (`MS-LS1-1` .. `HS-LS3-1`). |
| `inspect_microscope_slide` | Yes | Retrieve calibrated magnification metadata, micron scale bar data, and interactive viewer widget where available. |
| `get_biology_observation_guide` | Yes | Fetch structured classroom observation walkthroughs linked to real specimens on `wwaibio.com`. |

## Featured Optical Specimens & Guides

| Specimen | Scientific Name / Type | Magnifications | Direct Page |
| :--- | :--- | :--- | :--- |
| **Onion epidermal cells** | *Allium cepa* | 40x, 100x, 400x | [https://wwaibio.com/specimens/onion-epidermis](https://wwaibio.com/specimens/onion-epidermis?utm_source=github&utm_medium=readme_en&utm_campaign=mcp_repo) |
| **Euglena** | *Euglena gracilis* | 40x, 100x | [https://wwaibio.com/specimens/euglena-gracilis](https://wwaibio.com/specimens/euglena-gracilis?utm_source=github&utm_medium=readme_en&utm_campaign=mcp_repo) |
| **Human cheek epithelial cells** | *histology* | 40x, 100x | [https://wwaibio.com/specimens/human-cheek-epithelial-cells](https://wwaibio.com/specimens/human-cheek-epithelial-cells?utm_source=github&utm_medium=readme_en&utm_campaign=mcp_repo) |
| **Nerve cells** | *histology* | 40x, 100x | [https://wwaibio.com/specimens/nerve-cells](https://wwaibio.com/specimens/nerve-cells?utm_source=github&utm_medium=readme_en&utm_campaign=mcp_repo) |
| **Lower epidermis of a broad bean leaf** | *Vicia faba* | 40x, 100x | [https://wwaibio.com/specimens/broad-bean-lower-epidermis](https://wwaibio.com/specimens/broad-bean-lower-epidermis?utm_source=github&utm_medium=readme_en&utm_campaign=mcp_repo) |
| **Planarian (free-living flatworm)** | *Dugesia japonica* | 40x, 100x | [https://wwaibio.com/specimens/planarian](https://wwaibio.com/specimens/planarian?utm_source=github&utm_medium=readme_en&utm_campaign=mcp_repo) |

## Complete Real-Data Specimen & Guide Atlas (848 Verified Pages)

- [English Specimen Atlas (212 Real Optical Slides)](docs/SPECIMEN_ATLAS_EN.md)
- [简体中文标本全表（212 份真实光学切片）](docs/SPECIMEN_ATLAS_ZH.md)
- [English Observation Guides (212 Walkthroughs)](docs/OBSERVATION_GUIDES_EN.md)
- [简体中文观察指南全表（212 篇）](docs/OBSERVATION_GUIDES_ZH.md)
- [繁體中文標本全表（212 份真實光學切片）](docs/SPECIMEN_ATLAS_ZH_TW.md)
- [繁體中文觀察指南全表（212 篇）](docs/OBSERVATION_GUIDES_ZH_TW.md)
- [NGSS Life Science Curriculum Matrix](docs/NGSS_CURRICULUM_MATRIX.md)
- [Microscope Scale & Calibration Guide](https://wwaibio.com/guides/scale?utm_source=github&utm_medium=readme_en&utm_campaign=mcp_repo)
- [Official Web MCP Guide](https://wwaibio.com/mcp)
- [Machine-Readable Site Index (`llms.txt`)](https://wwaibio.com/llms.txt)

## Demo Prompts & Video

1. `Find real microscope slides I can use for NGSS standard MS-LS1-2.`
2. `Inspect the onion-epidermis microscope slide at 100x.`
3. `Inspect the planarian microscope slide.`
4. `Get the biology observation guide about why onion skin looks clear.`

- **Watch / Download 1080p Demo Video**: [wwai-bio-microscope-demo.mp4](https://github.com/stellarx-global/wwai-bio-microscope/releases/download/v1.0.0/wwai-bio-microscope-demo.mp4)

## Publisher & Support

- **Publisher**: **STELLARX GLOBAL PRIVATE LIMITED** (Singapore UEN `202548605M`)
- **Web**: [https://wwaibio.com](https://wwaibio.com/?utm_source=github&utm_medium=readme_en&utm_campaign=mcp_repo) · [简体中文](https://wwaibio.com/zh-Hans?utm_source=github&utm_medium=readme_en&utm_campaign=mcp_repo) · [繁體中文](https://wwaibio.com/zh-Hant?utm_source=github&utm_medium=readme_en&utm_campaign=mcp_repo)
- **Mobile**: [Google Play (`com.stellarx.wwai`)](https://play.google.com/store/apps/details?id=com.stellarx.wwai&hl=en) · [App Store (`id6800639725`)](https://apps.apple.com/us/app/wwai/id6800639725)
- **Support**: [https://wwaibio.com/support](https://wwaibio.com/support) · `support@wwaibio.com`
- **Legal**: [Privacy Policy](https://wwaibio.com/privacy) · [Terms of Service](https://wwaibio.com/terms)

## Optical Honesty (40×–1,000× NA 1.25 Oil vs. 100,000× Display Zoom) & Kit Comparisons

Consumer microscope listings claiming “40,000×–100,000×” optical power violate visible-light diffraction limits (`d = λ / (2 × NA) ≈ 200–212 nm` at `NA 1.25` oil, true useful optical limit `~1,000×–1,500×`). Wwai Bio separates **real optical capture objectives** (`Plan 4× NA 0.25 → 40×`, `Plan 10× NA 0.65 → 100×`, `Plan 40× NA 0.65 → 400×`, `Plan 100× OIL NA 1.25 → 1,000×`) from **calibrated 96 DPI screen display zoom** (`1 µm = 100 mm` at `100,000×`, explicitly labeled **“Optical + Digital Zoom”** beyond `capture × 10` with synchronized `µm/nm` scale bars).

- [Optical Specs & About (English)](https://wwaibio.com/about) · [Understanding Scale Guide](https://wwaibio.com/guides/scale)
- [300 Microscope & Slide Kit Comparisons](https://wwaibio.com/compare) (212+ published real slides, 30 core slides free without sign-in)
- [GitHub Pages Technical Docs](https://stellarx-global.github.io/wwai-bio-microscope/)

## Standalone Local `stdio` & Docker MCP Server (`v1.3.0` — Offline-Capable)

This repository includes a complete, **self-contained Node.js 18+ MCP server implementation** (`src/catalog.mjs`, `src/server.mjs`, `bin/wwai-bio-mcp.mjs`) with zero external runtime dependencies and **zero network calls**. It loads the bundled sanitized public snapshot (`data/public_catalog.json`, with automatic fallback to `docs/*.md`) directly from local disk:

- **212 real stained biological specimens** (`30` open interactive in browser with zero sign-in; `39` include `400×` captures; `1,000×` oil-immersion `NA 1.25` optical reference & expanding captures)
- **215 inquiry-led observation guides** (EN / ZH-Hans / ZH-Hant summaries, keywords, and prompts)
- **9 NGSS Life Science curriculum standards**
- **300 physical microscope & glass slide-box comparison guides** (`https://wwaibio.com/compare`)

**Local MCP Capabilities**:
- **5 Tools**: `search_microscope_slides`, `inspect_microscope_slide`, `get_biology_observation_guide`, `list_ngss_curriculum_slides`, and `compare_microscope_kits_and_optics` (fact-checks advertised magnification claims via Abbe diffraction physics + matches 300 kit guides + recommends instant open digital slides)
- **4 Slash Prompts**: `/evaluate-microscope-or-slide-kit`, `/verify-magnification-claim`, `/compare-two-biology-specimens`, `/ngss-classroom-observation-plan`
- **3 Resources**: `wwai://catalog/summary`, `wwai://ngss/matrix`, `wwai://optics/calibration`
- Outbound `wwaibio.com` links include `utm_source=mcp_local` attribution for end-to-end funnel measurement.

### Run locally over `stdio` (Node.js 18+, zero dependencies, runs offline)

```bash
npx -y github:stellarx-global/wwai-bio-microscope
```

Or add to Claude Desktop / Cursor / Windsurf MCP config:

```json
{
  "mcpServers": {
    "wwai-bio-microscope": {
      "command": "npx",
      "args": ["-y", "github:stellarx-global/wwai-bio-microscope"]
    }
  }
}
```

### Run locally with Docker (offline-capable)

```bash
docker build -t wwai-bio-mcp https://github.com/stellarx-global/wwai-bio-microscope.git
docker run -i --rm wwai-bio-mcp
```

### Optional Cloud Streamable HTTP Connector

For browser or mobile AI clients that prefer a hosted HTTP endpoint instead of running the standalone local server, a separate cloud Streamable HTTP deployment is available at `https://mcp.wwaibio.com/mcp` (listed on [Glama MCP Connectors](https://glama.ai/mcp/connectors/com.wwaibio/microscope)).
