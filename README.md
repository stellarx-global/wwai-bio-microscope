# Wwai Bio Microscope

Search and inspect **212 real optical biology microscope slides** with calibrated micron scale bars, NGSS life science standard mapping, and structured classroom observation guides via remote Streamable HTTP MCP (`https://mcp.wwaibio.com/mcp`).

No sign-in, API key, or local installation is required for the public read-only catalog.

![Wwai Bio Microscope interactive viewer showing calibrated onion epidermis slide and micron scale bar](./assets/showcase-2-interactive-viewer.png)

## Key Highlights

- **212 Real Optical Biology Slides** across botany, zoology, microbiology, histology, and cell biology — never AI-synthesized images.
- **25 Open Interactive Multi-Magnification Slides** with calibrated `px_per_um` micron scale bars (`ui://widget/slide-viewer.html`).
- **187 Controlled Specimen Previews** returning clean cover metadata and direct canonical links on `https://wwaibio.com` with zero tile leakage.
- **212 Classroom Observation Guides** mapped to real optical specimens for NGSS-aligned lesson planning and lab worksheets.
- **Public Read-Only & Stateless** Streamable HTTP endpoint (`POST /mcp`, CORS enabled, zero credentials or personal data access).

![NGSS MS-LS1-2 search results returned live by mcp.wwaibio.com/mcp](./assets/showcase-1-ngss-search.png)

## Connect in 1 Step

| Platform | Connection |
| :--- | :--- |
| **Remote MCP Endpoint** | `https://mcp.wwaibio.com/mcp` *(Streamable HTTP, Auth: `None`)* |
| **Official MCP Registry / VS Code `@mcp`** | `com.wwaibio/microscope` |
| **ChatGPT Plugin Directory** | Add remote MCP server `https://mcp.wwaibio.com/mcp` *(Auth: `None`)* |
| **Claude Connectors** | Add custom connector `https://mcp.wwaibio.com/mcp` *(Auth: `None`)* |
| **Gemini CLI** | `gemini extensions install https://github.com/stellarx-global/wwai-bio-microscope` |
| **Google Antigravity** | `agy plugin install wwai-bio-microscope@antigravity-plugins-partners` |

### Manual MCP Config (`mcp.json`)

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

## Tools

| Tool | Read-Only | Purpose |
| :--- | :---: | :--- |
| `search_microscope_slides` | Yes | Search by keyword, scientific name, category, or NGSS code (`MS-LS1-1` .. `HS-LS3-1`). |
| `inspect_microscope_slide` | Yes | Retrieve calibrated magnification metadata, micron scale bar data, and interactive viewer widget where available. |
| `get_biology_observation_guide` | Yes | Fetch structured classroom observation walkthroughs linked to real specimens on `wwaibio.com`. |

## Demo Prompts

1. `Find real microscope slides I can use for NGSS standard MS-LS1-2.`
2. `Inspect the onion-epidermis microscope slide at 100x.`
3. `Inspect the planarian microscope slide.`
4. `Get the biology observation guide about why onion skin looks clear.`

## Demo Video

- Watch / Download: [wwai-bio-microscope-demo.mp4](https://github.com/stellarx-global/wwai-bio-microscope/releases/download/v1.0.0/wwai-bio-microscope-demo.mp4)

## Publisher & Support

- **Publisher**: STELLARX GLOBAL PRIVATE LIMITED (Singapore UEN `202548605M`)
- **Website**: https://wwaibio.com
- **Support**: https://wwaibio.com/support · `support@wwaibio.com`
- **Privacy Policy**: https://wwaibio.com/privacy
- **Terms of Service**: https://wwaibio.com/terms
