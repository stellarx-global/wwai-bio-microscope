<div align="center">

# Wwai Bio Microscope：212 張真實光學顯微玻片與 AI 生物連接器

**[ 官方網站 ](https://wwaibio.com/zh-Hant?utm_source=github&utm_medium=readme_zh_hant&utm_campaign=mcp_repo)** · **[ 線上標本庫 ](https://wwaibio.com/zh-Hant/specimens?utm_source=github&utm_medium=readme_zh_hant&utm_campaign=mcp_repo)** · **[ 生物科普問答 ](https://wwaibio.com/zh-Hant/qa?utm_source=github&utm_medium=readme_zh_hant&utm_campaign=mcp_repo)** · **[ Android App ](https://play.google.com/store/apps/details?id=com.stellarx.wwai&hl=zh-TW)** · **[ iOS App ](https://apps.apple.com/tw/app/wwai/id6800639725)** · **[ 系統架構 ](ARCHITECTURE.md)** · **[ 安全與隱私 ](SECURITY.md)**

[English](README.md) | [简体中文](README_ZH.md) | [繁體中文](README_ZH_TW.md) | [日本語](README_JA.md) | [한국어](README_KO.md) | [Deutsch](README_DE.md) | [Español](README_ES.md) | [Português](README_PT.md) | [Tiếng Việt](README_VI.md) | [Bahasa Indonesia](README_ID.md) | [ภาษาไทย](README_TH.md)

</div>

---

**Wwai Bio Microscope** 提供 **212 張真實光學數位顯微玻片**、校準微米（`µm`）比例尺、NGSS 課綱對照與 **212 篇觀察指南**，支援網頁版、Android / iOS 行動應用程式與 AI 助手（ChatGPT、Claude、Google Antigravity、Gemini CLI、VS Code `@mcp`）。

![Wwai Bio Microscope interactive viewer showing calibrated onion epidermis slide and micron scale bar](./assets/showcase-2-interactive-viewer.png)

## 跨平台生態（網頁 · Android · iOS · AI 代理）

透過單一真實光學標本庫串聯瀏覽器、手機與 AI 對話環境：

| 平台 | 官方連結 | 適用情境 |
| :--- | :--- | :--- |
| **網頁版數位顯微鏡** | [wwaibio.com](https://wwaibio.com/?utm_source=github&utm_medium=readme_zh_hant&utm_campaign=mcp_repo) | 高解析度瀏覽器縮放觀察與課堂教學 |
| **Android 應用程式（Google Play）** | [Google Play · `com.stellarx.wwai`](https://play.google.com/store/apps/details?id=com.stellarx.wwai&hl=zh-TW) | 行動端顯微切片探索與生物複習 |
| **iOS 應用程式（App Store）** | [App Store · `id6800639725`](https://apps.apple.com/tw/app/wwai/id6800639725) | iPhone 與 iPad 隨身生物顯微實驗室 |
| **遠端唯讀 MCP 端點** | `https://mcp.wwaibio.com/mcp` | 免登入 Streamable HTTP（`com.wwaibio/microscope`） |

![NGSS MS-LS1-2 search results returned live by mcp.wwaibio.com/mcp](./assets/showcase-1-ngss-search.png)

## 1 步驟連接 AI 助手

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

## 唯讀 MCP 工具

| Tool | Read-Only | Description |
| :--- | :---: | :--- |
| `search_microscope_slides` | Yes | Search by keyword, scientific name, category, or NGSS code (`MS-LS1-1` .. `HS-LS3-1`). |
| `inspect_microscope_slide` | Yes | Retrieve calibrated magnification metadata, micron scale bar data, and interactive viewer widget where available. |
| `get_biology_observation_guide` | Yes | Fetch structured classroom observation walkthroughs linked to real specimens on `wwaibio.com`. |

## 精選光學標本與指南

| Specimen | Scientific Name / Type | Magnifications | Direct Page |
| :--- | :--- | :--- | :--- |
| **Onion epidermal cells** | *Allium cepa* | 40x, 100x, 400x | [https://wwaibio.com/specimens/onion-epidermis](https://wwaibio.com/specimens/onion-epidermis?utm_source=github&utm_medium=readme_zh_hant&utm_campaign=mcp_repo) |
| **Euglena** | *Euglena gracilis* | 40x, 100x | [https://wwaibio.com/specimens/euglena-gracilis](https://wwaibio.com/specimens/euglena-gracilis?utm_source=github&utm_medium=readme_zh_hant&utm_campaign=mcp_repo) |
| **Human cheek epithelial cells** | *histology* | 40x, 100x | [https://wwaibio.com/specimens/human-cheek-epithelial-cells](https://wwaibio.com/specimens/human-cheek-epithelial-cells?utm_source=github&utm_medium=readme_zh_hant&utm_campaign=mcp_repo) |
| **Nerve cells** | *histology* | 40x, 100x | [https://wwaibio.com/specimens/nerve-cells](https://wwaibio.com/specimens/nerve-cells?utm_source=github&utm_medium=readme_zh_hant&utm_campaign=mcp_repo) |
| **Lower epidermis of a broad bean leaf** | *Vicia faba* | 40x, 100x | [https://wwaibio.com/specimens/broad-bean-lower-epidermis](https://wwaibio.com/specimens/broad-bean-lower-epidermis?utm_source=github&utm_medium=readme_zh_hant&utm_campaign=mcp_repo) |
| **Planarian (free-living flatworm)** | *Dugesia japonica* | 40x, 100x | [https://wwaibio.com/specimens/planarian](https://wwaibio.com/specimens/planarian?utm_source=github&utm_medium=readme_zh_hant&utm_campaign=mcp_repo) |

## 完整標本與觀察指南索引（848 個已驗證頁面）

- [English Specimen Atlas (212 Real Optical Slides)](docs/SPECIMEN_ATLAS_EN.md)
- [简体中文标本全表（212 份真实光学切片）](docs/SPECIMEN_ATLAS_ZH_TW.md)
- [English Observation Guides (212 Walkthroughs)](docs/OBSERVATION_GUIDES_EN.md)
- [简体中文观察指南全表（212 篇）](docs/OBSERVATION_GUIDES_ZH_TW.md)
- [NGSS Life Science Curriculum Matrix](docs/NGSS_CURRICULUM_MATRIX.md)
- [Microscope Scale & Calibration Guide](https://wwaibio.com/guides/scale?utm_source=github&utm_medium=readme_zh_hant&utm_campaign=mcp_repo)

## 示範提示詞與影片

1. `Find real microscope slides I can use for NGSS standard MS-LS1-2.`
2. `Inspect the onion-epidermis microscope slide at 100x.`
3. `Inspect the planarian microscope slide.`
4. `Get the biology observation guide about why onion skin looks clear.`

- **觀看 / 下載 1080p 示範影片**: [wwai-bio-microscope-demo.mp4](https://github.com/stellarx-global/wwai-bio-microscope/releases/download/v1.0.0/wwai-bio-microscope-demo.mp4)

## 發布單位與支援

- **Publisher**: **STELLARX GLOBAL PRIVATE LIMITED** (Singapore UEN `202548605M`)
- **Web**: [https://wwaibio.com](https://wwaibio.com/?utm_source=github&utm_medium=readme_zh_hant&utm_campaign=mcp_repo) · [中文版](https://wwaibio.com/zh-Hant?utm_source=github&utm_medium=readme_zh_hant&utm_campaign=mcp_repo)
- **Mobile**: [Google Play (`com.stellarx.wwai`)](https://play.google.com/store/apps/details?id=com.stellarx.wwai&hl=zh-TW) · [App Store (`id6800639725`)](https://apps.apple.com/tw/app/wwai/id6800639725)
- **Support**: [https://wwaibio.com/support](https://wwaibio.com/support) · `support@wwaibio.com`
- **Legal**: [Privacy Policy](https://wwaibio.com/privacy) · [Terms of Service](https://wwaibio.com/terms)

## 光學規格誠實揭露（40×–1,000× 油鏡 NA 1.25 vs. 100,000× 螢幕顯示倍率）與套件對比

市售「4 萬倍 / 10 萬倍顯微鏡」違反可見光阿貝繞射極限（`NA 1.25` 油鏡真實光學極限約 `1,000×–1,500×`）。Wwai Bio 嚴格區分**真實光學拍攝物鏡**（`Plan 4× NA 0.25`、`Plan 10× NA 0.65`、`Plan 40× NA 0.65`、`Plan 100× OIL NA 1.25`）與**96 DPI 校準螢幕顯示倍率**（`100,000×` 下 `1 µm = 100 mm`，超過光學倍率 10 倍即誠實標示 **「光學底片 + 數位放大」** 並同步換算 `µm/nm` 比例尺）。

- [光學規格與關於（繁體中文）](https://wwaibio.com/zh-Hant/about) · [微米比例尺閱讀指南](https://wwaibio.com/guides/scale)
- [300 篇顯微鏡與玻片套組對比](https://wwaibio.com/compare)（212+ 份真實染色玻片，30 份核心切片免登入免費瀏覽）
- [GitHub Pages 技術文件站](https://stellarx-global.github.io/wwai-bio-microscope/)
