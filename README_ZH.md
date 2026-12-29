<div align="center">

# Wwai Bio Microscope：220 张真实光学显微玻片与 AI 生物连接器

**[ 官方网站 ](https://wwaibio.com/zh-Hans?utm_source=github&utm_medium=readme_zh_hans&utm_campaign=mcp_repo)** · **[ 在线标本库 ](https://wwaibio.com/zh-Hans/specimens?utm_source=github&utm_medium=readme_zh_hans&utm_campaign=mcp_repo)** · **[ 生物科普问答 ](https://wwaibio.com/zh-Hans/qa?utm_source=github&utm_medium=readme_zh_hans&utm_campaign=mcp_repo)** · **[ 安卓客户端 ](https://play.google.com/store/apps/details?id=com.stellarx.wwai&hl=zh-CN)** · **[ iOS 客户端 ](https://apps.apple.com/sg/app/wwai/id6800639725)** · **[ 系统架构 ](ARCHITECTURE.md)** · **[ 安全与隐私 ](SECURITY.md)**

[English](README.md) | [简体中文](README_ZH.md) | [繁體中文](README_ZH_TW.md) | [日本語](README_JA.md) | [한국어](README_KO.md) | [Deutsch](README_DE.md) | [Español](README_ES.md) | [Português](README_PT.md) | [Tiếng Việt](README_VI.md) | [Bahasa Indonesia](README_ID.md) | [ภาษาไทย](README_TH.md)

</div>

---

**Wwai Bio Microscope** 将 **220 张真实物理光学数字显微玻片**（含精确微米 `µm` 标尺与 NGSS 课标映射）及 **220 篇结构化观察指南** 接入网页端、移动端 App 与主流 AI 助手（ChatGPT、Claude、Google Antigravity、Gemini CLI、VS Code `@mcp`）。所有切片均为真实显微光学实拍，绝无 AI 伪造细胞结构。

![Wwai Bio Microscope interactive viewer showing calibrated onion epidermis slide and micron scale bar](./assets/showcase-2-interactive-viewer.png)

## 全端协同生态（网页端 · 安卓 · iOS · AI 智能体）

一套权威真实标本底库，覆盖浏览器、手机平板与 AI 对话框：

| 客户端 / 入口 | 直达地址 | 核心场景 |
| :--- | :--- | :--- |
| **网页版数字显微镜** | [wwaibio.com/zh-Hans](https://wwaibio.com/zh-Hans?utm_source=github&utm_medium=readme_zh_hans&utm_campaign=mcp_repo) | 免安装浏览器十亿像素缩放、微米标尺测量与 220 篇科普问答 |
| **Android 安卓版（Google Play）** | [Google Play · `com.stellarx.wwai`](https://play.google.com/store/apps/details?id=com.stellarx.wwai&hl=zh-CN) | 手机触控观片、随时随地生物实验复习与观察记录 |
| **iOS 版（App Store）** | [App Store · `id6800639725`](https://apps.apple.com/sg/app/wwai/id6800639725) | iPhone / iPad 流畅光学切片浏览与随身生物实验室 |
| **远程只读 MCP 网关** | `https://mcp.wwaibio.com/mcp` | 免登录 Streamable HTTP（官方注册表 `com.wwaibio/microscope`） |

![NGSS MS-LS1-2 search results returned live by mcp.wwaibio.com/mcp](./assets/showcase-1-ngss-search.png)

## 1 步接入 AI 助手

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

## 只读 MCP 工具清单

| Tool | Read-Only | Description |
| :--- | :---: | :--- |
| `search_microscope_slides` | Yes | Search by keyword, scientific name, category, or NGSS code (`MS-LS1-1` .. `HS-LS3-1`). |
| `inspect_microscope_slide` | Yes | Retrieve calibrated magnification metadata, micron scale bar data, and interactive viewer widget where available. |
| `get_biology_observation_guide` | Yes | Fetch structured classroom observation walkthroughs linked to real specimens on `wwaibio.com`. |

## 精选光学标本与观察指南

| Specimen | Scientific Name / Type | Magnifications | Direct Page |
| :--- | :--- | :--- | :--- |
| **Onion epidermal cells** | *Allium cepa* | 40x, 100x, 400x | [https://wwaibio.com/specimens/onion-epidermis](https://wwaibio.com/specimens/onion-epidermis?utm_source=github&utm_medium=readme_zh_hans&utm_campaign=mcp_repo) |
| **Euglena** | *Euglena gracilis* | 40x, 100x | [https://wwaibio.com/specimens/euglena-gracilis](https://wwaibio.com/specimens/euglena-gracilis?utm_source=github&utm_medium=readme_zh_hans&utm_campaign=mcp_repo) |
| **Human cheek epithelial cells** | *histology* | 40x, 100x | [https://wwaibio.com/specimens/human-cheek-epithelial-cells](https://wwaibio.com/specimens/human-cheek-epithelial-cells?utm_source=github&utm_medium=readme_zh_hans&utm_campaign=mcp_repo) |
| **Nerve cells** | *histology* | 40x, 100x | [https://wwaibio.com/specimens/nerve-cells](https://wwaibio.com/specimens/nerve-cells?utm_source=github&utm_medium=readme_zh_hans&utm_campaign=mcp_repo) |
| **Lower epidermis of a broad bean leaf** | *Vicia faba* | 40x, 100x | [https://wwaibio.com/specimens/broad-bean-lower-epidermis](https://wwaibio.com/specimens/broad-bean-lower-epidermis?utm_source=github&utm_medium=readme_zh_hans&utm_campaign=mcp_repo) |
| **Planarian (free-living flatworm)** | *Dugesia japonica* | 40x, 100x | [https://wwaibio.com/specimens/planarian](https://wwaibio.com/specimens/planarian?utm_source=github&utm_medium=readme_zh_hans&utm_campaign=mcp_repo) |

## 全量真实标本与科普问答索引（848 个已验证页面）

- [English Specimen Atlas (220 Real Optical Slides)](docs/SPECIMEN_ATLAS_EN.md)
- [简体中文标本全表（220 份真实光学切片）](docs/SPECIMEN_ATLAS_ZH.md)
- [English Observation Guides (220 Walkthroughs)](docs/OBSERVATION_GUIDES_EN.md)
- [简体中文观察指南全表（220 篇）](docs/OBSERVATION_GUIDES_ZH.md)
- [NGSS Life Science Curriculum Matrix](docs/NGSS_CURRICULUM_MATRIX.md)
- [Microscope Scale & Calibration Guide](https://wwaibio.com/guides/scale?utm_source=github&utm_medium=readme_zh_hans&utm_campaign=mcp_repo)

## 示例提问与演示视频

1. `Find real microscope slides I can use for NGSS standard MS-LS1-2.`
2. `Inspect the onion-epidermis microscope slide at 100x.`
3. `Inspect the planarian microscope slide.`
4. `Get the biology observation guide about why onion skin looks clear.`

- **观看 / 下载 1080p 演示视频**: [wwai-bio-microscope-demo.mp4](https://github.com/stellarx-global/wwai-bio-microscope/releases/download/v1.0.0/wwai-bio-microscope-demo.mp4)

## 发布主体与支持

- **Publisher**: **STELLARX GLOBAL PRIVATE LIMITED** (Singapore UEN `202548605M`)
- **Web**: [https://wwaibio.com](https://wwaibio.com/?utm_source=github&utm_medium=readme_zh_hans&utm_campaign=mcp_repo) · [中文版](https://wwaibio.com/zh-Hans?utm_source=github&utm_medium=readme_zh_hans&utm_campaign=mcp_repo)
- **Mobile**: [Google Play (`com.stellarx.wwai`)](https://play.google.com/store/apps/details?id=com.stellarx.wwai&hl=zh-CN) · [App Store (`id6800639725`)](https://apps.apple.com/sg/app/wwai/id6800639725)
- **Support**: [https://wwaibio.com/support](https://wwaibio.com/support) · `support@wwaibio.com`
- **Legal**: [Privacy Policy](https://wwaibio.com/privacy) · [Terms of Service](https://wwaibio.com/terms)

## 光学规格诚实说明（40×–1,000× 油镜 NA 1.25 vs. 100,000× 屏幕显示倍率）与套件对比

电商标称的“4 万倍 / 10 万倍显微镜”违反可见光阿贝衍射极限（`NA 1.25` 油镜真实光学极限约 `1,000×–1,500×`）。Wwai Bio 严格区分**真实光学拍摄物镜**（`Plan 4× NA 0.25`、`Plan 10× NA 0.65`、`Plan 40× NA 0.65`、`Plan 100× OIL NA 1.25`）与**96 DPI 校准屏幕显示倍率**（`100,000×` 下 `1 µm = 100 mm`，超过光学倍率 10 倍即诚实标注 **“光学底片 + 数字放大”** 并同步换算 `µm/nm` 标尺）。

- [光学规格与关于](https://wwaibio.com/zh-Hans/about) · [微米比例尺阅读指南](https://wwaibio.com/guides/scale)
- [300 篇显微镜与玻片套装对比](https://wwaibio.com/zh-Hans/compare)（212+ 份真实染色玻片，30 份核心切片免登录免费浏览）
- [GitHub Pages 技术文档站](https://stellarx-global.github.io/wwai-bio-microscope/)
