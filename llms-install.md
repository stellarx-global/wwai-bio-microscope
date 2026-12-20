# Wwai Bio Microscope — LLM / Agent Automated Installation Guide

This guide describes the 1-step setup for **Wwai Bio Microscope**, a public read-only remote MCP server serving **212 real optical biology microscope slides**, calibrated micron (`µm`) scale bars, and **212 structured observation guides** aligned to NGSS life science standards (`MS-LS1-1` through `HS-LS3-1`).

- **Remote MCP Endpoint**: `https://mcp.wwaibio.com/mcp`
- **Transport**: Streamable HTTP (`streamable-http`)
- **Authentication**: None (public read-only, no API key or OAuth required)
- **Official MCP Registry ID**: `com.wwaibio/microscope`
- **Official Website**: https://wwaibio.com
- **Repository**: https://github.com/stellarx-global/wwai-bio-microscope

---

## Standard MCP Client Configuration (Claude Desktop / Cursor / Windsurf / Cline)

Add the following entry to your client's MCP configuration file (`mcpServers`):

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

For clients that expect `transport` / `url` format (e.g., Cline remote Streamable HTTP):

```json
{
  "mcpServers": {
    "wwai-bio": {
      "url": "https://mcp.wwaibio.com/mcp",
      "type": "streamableHttp",
      "disabled": false,
      "autoApprove": []
    }
  }
}
```

---

## One-Click & CLI Installations

- **Claude Connectors (Web / Desktop)**:
  Open https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=Wwai%20Bio%20Microscope&connectorUrl=https%3A%2F%2Fmcp.wwaibio.com%2Fmcp
- **Claude Code CLI**:
  ```bash
  claude mcp add --transport http wwai-bio https://mcp.wwaibio.com/mcp
  ```
- **VS Code (`@mcp` / Official Registry)**:
  Search `com.wwaibio/microscope` in VS Code Extensions (`@mcp`), or add to `.vscode/mcp.json`:
  ```json
  {
    "servers": {
      "wwai-bio": {
        "type": "http",
        "url": "https://mcp.wwaibio.com/mcp"
      }
    }
  }
  ```
- **Gemini CLI**:
  ```bash
  gemini extensions install https://github.com/stellarx-global/wwai-bio-microscope
  ```
- **Google Antigravity**:
  ```bash
  agy plugin install wwai-bio-microscope@antigravity-plugins-partners
  ```
- **ChatGPT Plugin Directory**:
  Add remote Streamable HTTP MCP endpoint `https://mcp.wwaibio.com/mcp` with `Auth: None`.

---

## Available Tools (All Read-Only)

1. `search_microscope_slides` — Search 212 real optical microscope slides by keyword, scientific name, category, or NGSS code (`MS-LS1-1` .. `HS-LS3-1`).
2. `inspect_microscope_slide` — Retrieve calibrated magnification metadata, micron scale bar calibration, preview image URL, and interactive viewer widget metadata where available.
3. `get_biology_observation_guide` — Retrieve structured classroom observation walkthroughs linked to real specimen pages on `https://wwaibio.com`.

## Verification Check

After connecting, run any of these read-only prompts:

1. `Find real microscope slides I can use for NGSS standard MS-LS1-2.`
2. `Inspect the onion-epidermis microscope slide at 100x.`
3. `Get the biology observation guide about why onion skin looks clear.`

## Support & Legal

- **Publisher**: STELLARX GLOBAL PRIVATE LIMITED (Singapore UEN `202548605M`)
- **Support**: https://wwaibio.com/support · `support@wwaibio.com`
- **Privacy Policy**: https://wwaibio.com/privacy
- **Terms of Service**: https://wwaibio.com/terms
