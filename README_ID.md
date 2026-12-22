<div align="center">

# Wwai Bio Microscope: 212 Preparat Optik Asli & Server MCP AI

**[ Situs Resmi ](https://wwaibio.com/?utm_source=github&utm_medium=readme_id&utm_campaign=mcp_repo)** · **[ Koleksi Preparat ](https://wwaibio.com/specimens?utm_source=github&utm_medium=readme_id&utm_campaign=mcp_repo)** · **[ Tanya Jawab ](https://wwaibio.com/qa?utm_source=github&utm_medium=readme_id&utm_campaign=mcp_repo)** · **[ Aplikasi Android ](https://play.google.com/store/apps/details?id=com.stellarx.wwai&hl=id)** · **[ Aplikasi iOS ](https://apps.apple.com/id/app/wwai/id6800639725)** · **[ Arsitektur ](ARCHITECTURE.md)** · **[ Keamanan ](SECURITY.md)**

[English](README.md) | [简体中文](README_ZH.md) | [繁體中文](README_ZH_TW.md) | [日本語](README_JA.md) | [한국어](README_KO.md) | [Deutsch](README_DE.md) | [Español](README_ES.md) | [Português](README_PT.md) | [Tiếng Việt](README_VI.md) | [Bahasa Indonesia](README_ID.md) | [ภาษาไทย](README_TH.md)

</div>

---

**Wwai Bio Microscope** menghadirkan **212 preparat mikroskop biologi optik asli** dengan skala mikrometer (`µm`) terkalibrasi, pemetaan NGSS, dan **212 panduan observasi** ke browser, aplikasi seluler, dan agen AI (ChatGPT, Claude, Google Antigravity, Gemini CLI, VS Code `@mcp`).

![Wwai Bio Microscope interactive viewer showing calibrated onion epidermis slide and micron scale bar](./assets/showcase-2-interactive-viewer.png)

## Ekosistem Lintas Platform (Web · Android · iOS · AI)

Gunakan katalog preparat optik terverifikasi yang sama di web, ponsel, dan asisten AI:

| Platform | Tautan | Kegunaan Utama |
| :--- | :--- | :--- |
| **Mikroskop Digital Web** | [wwaibio.com](https://wwaibio.com/?utm_source=github&utm_medium=readme_id&utm_campaign=mcp_repo) | Zoom resolusi tinggi di browser, ukur skala µm & panduan |
| **Aplikasi Android (Google Play)** | [Google Play · `com.stellarx.wwai`](https://play.google.com/store/apps/details?id=com.stellarx.wwai&hl=id) | Eksplorasi laboratorium biologi praktis di ponsel |
| **Aplikasi iOS (App Store)** | [App Store · `id6800639725`](https://apps.apple.com/id/app/wwai/id6800639725) | Penampil preparat optik untuk iPhone & iPad |
| **Server MCP Jarak Jauh** | `https://mcp.wwaibio.com/mcp` | Baca-saja tanpa login (`com.wwaibio/microscope`) |

![NGSS MS-LS1-2 search results returned live by mcp.wwaibio.com/mcp](./assets/showcase-1-ngss-search.png)

## Hubungkan dalam 1 Langkah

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

## Alat MCP (Baca-saja)

| Tool | Read-Only | Description |
| :--- | :---: | :--- |
| `search_microscope_slides` | Yes | Search by keyword, scientific name, category, or NGSS code (`MS-LS1-1` .. `HS-LS3-1`). |
| `inspect_microscope_slide` | Yes | Retrieve calibrated magnification metadata, micron scale bar data, and interactive viewer widget where available. |
| `get_biology_observation_guide` | Yes | Fetch structured classroom observation walkthroughs linked to real specimens on `wwaibio.com`. |

## Preparat & Panduan Unggulan

| Specimen | Scientific Name / Type | Magnifications | Direct Page |
| :--- | :--- | :--- | :--- |
| **Onion epidermal cells** | *Allium cepa* | 40x, 100x, 400x | [https://wwaibio.com/specimens/onion-epidermis](https://wwaibio.com/specimens/onion-epidermis?utm_source=github&utm_medium=readme_id&utm_campaign=mcp_repo) |
| **Euglena** | *Euglena gracilis* | 40x, 100x | [https://wwaibio.com/specimens/euglena-gracilis](https://wwaibio.com/specimens/euglena-gracilis?utm_source=github&utm_medium=readme_id&utm_campaign=mcp_repo) |
| **Human cheek epithelial cells** | *histology* | 40x, 100x | [https://wwaibio.com/specimens/human-cheek-epithelial-cells](https://wwaibio.com/specimens/human-cheek-epithelial-cells?utm_source=github&utm_medium=readme_id&utm_campaign=mcp_repo) |
| **Nerve cells** | *histology* | 40x, 100x | [https://wwaibio.com/specimens/nerve-cells](https://wwaibio.com/specimens/nerve-cells?utm_source=github&utm_medium=readme_id&utm_campaign=mcp_repo) |
| **Lower epidermis of a broad bean leaf** | *Vicia faba* | 40x, 100x | [https://wwaibio.com/specimens/broad-bean-lower-epidermis](https://wwaibio.com/specimens/broad-bean-lower-epidermis?utm_source=github&utm_medium=readme_id&utm_campaign=mcp_repo) |
| **Planarian (free-living flatworm)** | *Dugesia japonica* | 40x, 100x | [https://wwaibio.com/specimens/planarian](https://wwaibio.com/specimens/planarian?utm_source=github&utm_medium=readme_id&utm_campaign=mcp_repo) |

## Atlas Lengkap Preparat & Panduan (848 halaman terverifikasi)

- [English Specimen Atlas (212 Real Optical Slides)](docs/SPECIMEN_ATLAS_EN.md)
- [简体中文标本全表（212 份真实光学切片）](docs/SPECIMEN_ATLAS_ZH.md)
- [English Observation Guides (212 Walkthroughs)](docs/OBSERVATION_GUIDES_EN.md)
- [简体中文观察指南全表（212 篇）](docs/OBSERVATION_GUIDES_ZH.md)
- [NGSS Life Science Curriculum Matrix](docs/NGSS_CURRICULUM_MATRIX.md)
- [Microscope Scale & Calibration Guide](https://wwaibio.com/guides/scale?utm_source=github&utm_medium=readme_id&utm_campaign=mcp_repo)

## Contoh Prompt & Video Demo

1. `Find real microscope slides I can use for NGSS standard MS-LS1-2.`
2. `Inspect the onion-epidermis microscope slide at 100x.`
3. `Inspect the planarian microscope slide.`
4. `Get the biology observation guide about why onion skin looks clear.`

- **Tonton / Unduh video demo 1080p**: [wwai-bio-microscope-demo.mp4](https://github.com/stellarx-global/wwai-bio-microscope/releases/download/v1.0.0/wwai-bio-microscope-demo.mp4)

## Penerbit & Dukungan

- **Publisher**: **STELLARX GLOBAL PRIVATE LIMITED** (Singapore UEN `202548605M`)
- **Web**: [https://wwaibio.com](https://wwaibio.com/?utm_source=github&utm_medium=readme_id&utm_campaign=mcp_repo) · [中文版](https://wwaibio.com/zh-Hans?utm_source=github&utm_medium=readme_id&utm_campaign=mcp_repo)
- **Mobile**: [Google Play (`com.stellarx.wwai`)](https://play.google.com/store/apps/details?id=com.stellarx.wwai&hl=id) · [App Store (`id6800639725`)](https://apps.apple.com/id/app/wwai/id6800639725)
- **Support**: [https://wwaibio.com/support](https://wwaibio.com/support) · `support@wwaibio.com`
- **Legal**: [Privacy Policy](https://wwaibio.com/privacy) · [Terms of Service](https://wwaibio.com/terms)
