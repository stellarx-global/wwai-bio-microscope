<div align="center">

# Wwai Bio Microscope：212 枚の実測光学顕微鏡スライド & AI MCP サーバー

**[ 公式サイト ](https://wwaibio.com/?utm_source=github&utm_medium=readme_ja&utm_campaign=mcp_repo)** · **[ 標本カタログ ](https://wwaibio.com/specimens?utm_source=github&utm_medium=readme_ja&utm_campaign=mcp_repo)** · **[ 生物 Q&A ](https://wwaibio.com/qa?utm_source=github&utm_medium=readme_ja&utm_campaign=mcp_repo)** · **[ Android アプリ ](https://play.google.com/store/apps/details?id=com.stellarx.wwai&hl=ja)** · **[ iOS アプリ ](https://apps.apple.com/jp/app/wwai/id6800639725)** · **[ アーキテクチャ ](ARCHITECTURE.md)** · **[ セキュリティ ](SECURITY.md)**

[English](README.md) | [简体中文](README_ZH.md) | [繁體中文](README_ZH_TW.md) | [日本語](README_JA.md) | [한국어](README_KO.md) | [Deutsch](README_DE.md) | [Español](README_ES.md) | [Português](README_PT.md) | [Tiếng Việt](README_VI.md) | [Bahasa Indonesia](README_ID.md) | [ภาษาไทย](README_TH.md)

</div>

---

**Wwai Bio Microscope** は、校正済みマイクロメートル（`µm`）スケールバーと NGSS 準拠メタデータを備えた **212 枚の実写光学顕微鏡スライド** と **212 件の観察ガイド** を、Web ブラウザ・モバイルアプリ・AI エージェント（ChatGPT、Claude、Google Antigravity、Gemini CLI、VS Code `@mcp`）へ提供します。

![Wwai Bio Microscope interactive viewer showing calibrated onion epidermis slide and micron scale bar](./assets/showcase-2-interactive-viewer.png)

## クロスプラットフォーム連携（Web・Android・iOS・AI）

同じ信頼できる光学標本カタログを Web・スマホ・AI チャットで横断利用できます：

| プラットフォーム | 公式リンク | 主な用途 |
| :--- | :--- | :--- |
| **Web デジタル顕微鏡** | [wwaibio.com](https://wwaibio.com/?utm_source=github&utm_medium=readme_ja&utm_campaign=mcp_repo) | ブラウザで高精細ズーム・スケール測定・観察ガイド閲覧 |
| **Android アプリ（Google Play）** | [Google Play · `com.stellarx.wwai`](https://play.google.com/store/apps/details?id=com.stellarx.wwai&hl=ja) | スマートフォンでの標本観察と理科授業サポート |
| **iOS アプリ（App Store）** | [App Store · `id6800639725`](https://apps.apple.com/jp/app/wwai/id6800639725) | iPhone / iPad でいつでも使えるモバイル顕微鏡 |
| **リモート MCP サーバー** | `https://mcp.wwaibio.com/mcp` | 認証不要・読み取り専用（`com.wwaibio/microscope`） |

![NGSS MS-LS1-2 search results returned live by mcp.wwaibio.com/mcp](./assets/showcase-1-ngss-search.png)

## 1 ステップで AI エージェントに接続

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

## MCP ツール一覧（読み取り専用）

| Tool | Read-Only | Description |
| :--- | :---: | :--- |
| `search_microscope_slides` | Yes | Search by keyword, scientific name, category, or NGSS code (`MS-LS1-1` .. `HS-LS3-1`). |
| `inspect_microscope_slide` | Yes | Retrieve calibrated magnification metadata, micron scale bar data, and interactive viewer widget where available. |
| `get_biology_observation_guide` | Yes | Fetch structured classroom observation walkthroughs linked to real specimens on `wwaibio.com`. |

## 注目スライド & 観察ガイド

| Specimen | Scientific Name / Type | Magnifications | Direct Page |
| :--- | :--- | :--- | :--- |
| **Onion epidermal cells** | *Allium cepa* | 40x, 100x, 400x | [https://wwaibio.com/specimens/onion-epidermis](https://wwaibio.com/specimens/onion-epidermis?utm_source=github&utm_medium=readme_ja&utm_campaign=mcp_repo) |
| **Euglena** | *Euglena gracilis* | 40x, 100x | [https://wwaibio.com/specimens/euglena-gracilis](https://wwaibio.com/specimens/euglena-gracilis?utm_source=github&utm_medium=readme_ja&utm_campaign=mcp_repo) |
| **Human cheek epithelial cells** | *histology* | 40x, 100x | [https://wwaibio.com/specimens/human-cheek-epithelial-cells](https://wwaibio.com/specimens/human-cheek-epithelial-cells?utm_source=github&utm_medium=readme_ja&utm_campaign=mcp_repo) |
| **Nerve cells** | *histology* | 40x, 100x | [https://wwaibio.com/specimens/nerve-cells](https://wwaibio.com/specimens/nerve-cells?utm_source=github&utm_medium=readme_ja&utm_campaign=mcp_repo) |
| **Lower epidermis of a broad bean leaf** | *Vicia faba* | 40x, 100x | [https://wwaibio.com/specimens/broad-bean-lower-epidermis](https://wwaibio.com/specimens/broad-bean-lower-epidermis?utm_source=github&utm_medium=readme_ja&utm_campaign=mcp_repo) |
| **Planarian (free-living flatworm)** | *Dugesia japonica* | 40x, 100x | [https://wwaibio.com/specimens/planarian](https://wwaibio.com/specimens/planarian?utm_source=github&utm_medium=readme_ja&utm_campaign=mcp_repo) |

## 全標本・観察ガイド索引（検証済み 848 ページ）

- [English Specimen Atlas (212 Real Optical Slides)](docs/SPECIMEN_ATLAS_EN.md)
- [简体中文标本全表（212 份真实光学切片）](docs/SPECIMEN_ATLAS_ZH.md)
- [English Observation Guides (212 Walkthroughs)](docs/OBSERVATION_GUIDES_EN.md)
- [简体中文观察指南全表（212 篇）](docs/OBSERVATION_GUIDES_ZH.md)
- [NGSS Life Science Curriculum Matrix](docs/NGSS_CURRICULUM_MATRIX.md)
- [Microscope Scale & Calibration Guide](https://wwaibio.com/guides/scale?utm_source=github&utm_medium=readme_ja&utm_campaign=mcp_repo)

## プロンプト例 & デモ動画

1. `Find real microscope slides I can use for NGSS standard MS-LS1-2.`
2. `Inspect the onion-epidermis microscope slide at 100x.`
3. `Inspect the planarian microscope slide.`
4. `Get the biology observation guide about why onion skin looks clear.`

- **1080p デモ動画を視聴 / ダウンロード**: [wwai-bio-microscope-demo.mp4](https://github.com/stellarx-global/wwai-bio-microscope/releases/download/v1.0.0/wwai-bio-microscope-demo.mp4)

## 発行元・サポート

- **Publisher**: **STELLARX GLOBAL PRIVATE LIMITED** (Singapore UEN `202548605M`)
- **Web**: [https://wwaibio.com](https://wwaibio.com/?utm_source=github&utm_medium=readme_ja&utm_campaign=mcp_repo) · [中文版](https://wwaibio.com/zh-Hans?utm_source=github&utm_medium=readme_ja&utm_campaign=mcp_repo)
- **Mobile**: [Google Play (`com.stellarx.wwai`)](https://play.google.com/store/apps/details?id=com.stellarx.wwai&hl=ja) · [App Store (`id6800639725`)](https://apps.apple.com/jp/app/wwai/id6800639725)
- **Support**: [https://wwaibio.com/support](https://wwaibio.com/support) · `support@wwaibio.com`
- **Legal**: [Privacy Policy](https://wwaibio.com/privacy) · [Terms of Service](https://wwaibio.com/terms)
