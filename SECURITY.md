# Security & Privacy Policy — Wwai Bio Microscope MCP

> Published by **STELLARX GLOBAL PRIVATE LIMITED** (Singapore UEN `202548605M`)  
> Support & security disclosures: **`support@wwaibio.com`** · [https://wwaibio.com/privacy](https://wwaibio.com/privacy) · [https://wwaibio.com/terms](https://wwaibio.com/terms)

## Read-Only Public Surface

| Property | Status |
| :--- | :--- |
| Authentication / Cookies / Session State | None (`No Auth`, stateless `POST /mcp`, no `Set-Cookie`, no `Mcp-Session-Id`) |
| Personal Data Collection via MCP | None (public educational catalog only) |
| Write / Destructive Actions | None (`readOnlyHint: true`, `destructiveHint: false`, `openWorldHint: false`) |
| Commerce / Checkout / Payment Prompts in MCP | None (zero checkout or payment URLs returned by tools) |
| Widget Sandbox CSP (`ui://widget/slide-viewer.html`) | `connectDomains: []`, `frameDomains: []`, `resourceDomains: ["https://public-wwai.stellarx.tech"]` |
| Transport Security | Pure IPv4 HTTPS (`TLSv1.2`), strict `OPTIONS` CORS preflight support |
| Official MCP Registry Provenance | DNS Ed25519 proof (`v=MCPv1`) published on `wwaibio.com` |

## Reporting a Security Issue

Please email **`support@wwaibio.com`** with reproduction steps. Do not open public issues with sensitive payloads.
