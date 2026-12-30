# Architecture Overview — Wwai Bio Microscope MCP

<div align="center">

**[ Official Website ](https://wwaibio.com/)** · **[ Specimen Atlas ](docs/SPECIMEN_ATLAS_EN.md)** · **[ Android App ](https://play.google.com/store/apps/details?id=com.stellarx.wwai&hl=en)** · **[ iOS App ](https://apps.apple.com/us/app/wwai/id6800639725)** · **[ Security ](SECURITY.md)**

</div>

---

## High-Level Design

`wwai-bio-microscope` exposes a thin, **stateless, public read-only** Streamable HTTP MCP gateway (`https://mcp.wwaibio.com/mcp`) backed by calibrated optical microscopy data served by `wwaibio.com`.

```text
AI Agent (ChatGPT / Claude / Antigravity / Gemini CLI / VS Code @mcp)
        │  HTTPS POST /mcp (Streamable HTTP, No Auth, CORS *)
        ▼
OCI Load Balancer (Pure IPv4 A record · TLS 1.2 · SNI)
        │
        ▼
Redundant Stateless wwai-mcp Nodes (gray2 & heart · Node.js 22)
        │  In-memory read cache (212 specimens · 30 interactive · 212 guides)
        ▼
Real Optical Specimen & Calibration API + Public CDN (public-wwai.stellarx.tech)
```

## Key Engineering Principles

1. **Zero Fabricated Imagery**: All 212 specimens are real prepared biological slides digitized optically with calibrated `px_per_um` metadata.
2. **Strict Access-Boundary Enforcement**:
   - **30 open interactive specimens** return calibrated WebP tile layers and render inside `ui://widget/slide-viewer.html`.
   - **182 catalog specimens** return only `cover_preview_url`, taxonomy metadata, and the canonical `https://wwaibio.com/specimens/<slug>` URL (`sources: []`, zero deep-zoom tile leakage).
3. **Cross-Platform Shared Knowledge Graph**:
   - **Web**: [`wwaibio.com`](https://wwaibio.com/) (EN) & [`wwaibio.com/zh-Hans`](https://wwaibio.com/zh-Hans) (简体中文) — 860 indexed URLs in `sitemap.xml`.
   - **Android**: [`com.stellarx.wwai` on Google Play](https://play.google.com/store/apps/details?id=com.stellarx.wwai&hl=en).
   - **iOS**: [`Wwai` (`id6800639725`) on Apple App Store](https://apps.apple.com/us/app/wwai/id6800639725).
   - **Official MCP Registry**: `com.wwaibio/microscope` (Ed25519 DNS-verified on `wwaibio.com`).

## Related Documents

- [NGSS Curriculum Matrix](docs/NGSS_CURRICULUM_MATRIX.md)
- [English Specimen Atlas (212 Slides)](docs/SPECIMEN_ATLAS_EN.md)
- [简体中文标本全表（212 份真实光学切片）](docs/SPECIMEN_ATLAS_ZH.md)
- [English Observation Guides (212 Guides)](docs/OBSERVATION_GUIDES_EN.md)
- [简体中文观察指南全表（215 篇）](docs/OBSERVATION_GUIDES_ZH.md)

## Optical Capture vs. Calibrated Display Magnification Reference

- **Optical capture baselines**: `Plan 4× (NA 0.25 -> 40×)`, `Plan 10× (NA 0.65 -> 100×)`, `Plan 40× (NA 0.65 -> 400×)`, `Plan 100× OIL (NA 1.25 -> 1,000×, ∞ / 0.17 mm)`.
- **Screen display zoom**: Calibrated against `REFERENCE_CSS_PITCH_UM = 25,400 / 96 ≈ 264.5833 µm / CSS px` (`displayMagnification = 264.5833 / specimen_um_per_css_px`; `1 µm = 100 mm` at `100,000×` display zoom, explicitly badged `"Optical + Digital Zoom"` beyond `capture_ratio × 10`).
- **Live docs**: [About & Optical Specs](https://wwaibio.com/about) · [Understanding Scale](https://wwaibio.com/guides/scale) · [300 Kit & Slide Comparisons](https://wwaibio.com/compare) · [GitHub Pages Docs Hub](https://stellarx-global.github.io/wwai-bio-microscope/)

## Dual Execution Modes

1. **Standalone Local `stdio` & Docker MCP Server (`src/catalog.mjs` + `src/server.mjs`, `v1.3.1`)**:
   - Complete zero-dependency Node.js 18+ JSON-RPC 2.0 MCP server implemented inside this repository.
   - Loads and indexes the bundled trilingual markdown datasets in `docs/` (`212` slides, `212` observation guides, `9` NGSS curriculum standards) directly from disk.
   - Exposes 5 read-only tools (including `compare_microscope_kits_and_optics`), 4 slash Prompts, and 3 JSON resources from the bundled public snapshot (`data/public_catalog.json`) with automatic 10-minute refresh from the live public catalog and silent offline fallback.
2. **Optional Cloud Streamable HTTP Endpoint (`https://mcp.wwaibio.com/mcp`)**:
   - Separate hosted deployment serving interactive WebP tile previews and live specimen metadata for cloud-only MCP clients.
