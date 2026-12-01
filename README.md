# BlueTodo Monitor · 中英双语桌面悬浮待办与目标追踪

> **简体中文** · 轻量 Windows 离线桌面悬浮待办（WinForms + WebView2），集成自定义「每日目标」打卡、「天数追踪」（正/倒计时）、待办手动/每月自动归档、3 步新手引导与 GitHub 双通道更新检测。  
> **English** · A lightweight, offline-first bilingual Windows floating desktop todo widget (WinForms + WebView2) enhanced with **Daily Goals**, **Day Trackers (Count-Up & Countdown)**, **Scheduled Auto-Archiving**, **3-Step Onboarding**, and a **Dual-Channel GitHub Release Updater**.

<p align="center">
  <a href="#简体中文">简体中文</a> &nbsp;|&nbsp; <a href="#english">English</a>
</p>

<p align="center">
  <img src="docs/banner.png" alt="BlueTodo Monitor Bilingual Banner" width="100%" />
</p>

<p align="center">
  <img src="docs/preview-compact.png" alt="BlueTodo Monitor Compact Bar Preview" width="380" />
</p>

<details>
  <summary align="center">点击展开查看主界面 1:1 高清预览（中文 / English）· Click to expand 1:1 previews</summary>
  <br />
  <p align="center">
    <img src="docs/preview-main.png" alt="BlueTodo Monitor 简体中文主面板" width="380" />
    &nbsp;&nbsp;
    <img src="docs/preview-main-en.png" alt="BlueTodo Monitor English Main Panel" width="380" />
  </p>
</details>

---

<a id="简体中文"></a>

## 简体中文

### 致谢与授权说明

本项目基于原版 **BlueTodo 1.3.5** 进行二次增量开发，已获原作者授权开源。

- 原版项目与作者致谢：andrew
- 本项目开源协议：[MIT License](LICENSE)

---

### 核心功能亮点（v1.6.0）

- **全界面中英双语（`state.lang`，v1.6.0 新增）**：
  - **自动识别**：首次全新启动自动按系统语言选择 **简体中文 / English**；从 `v1.4.x` / `v1.5.x` 升级且存在本地历史数据时默认保持中文，不打扰已有习惯。
  - **即时切换**：设置页新增「界面语言 / Language」分段开关，3 步新手教程右上角新增 `中文 / EN` 快捷切换按钮；切换语言时自动同步未自定义的默认标签与区块标题，并完整保留用户的自定义内容。
  - **全链路本地化**：覆盖主界面、预设模板、日历/周/月回顾与总结文本导出、提示气泡及更新日志要点提取。
- **锁定态防误触 + 一键 `+`/`−` 计数**：桌面默认置顶并处于「锁定」状态，隐藏增删改入口防止误触；同时保留待办勾选、标签筛选、监控面板折叠与目标 `+`/`−` 按钮直点，高频操作零阻力。
- **通用「每日目标」监控**：
  - 解锁后支持修改区块标题，自由新增/编辑/删除目标项（删除支持 4.5 秒「撤销」兜底）。
  - 支持分类名称、6 色标识、自定义单位（如 条/小时/分钟/杯）、自定义步长（正整数）以及 4 种独立重置周期：**每日 / 每周（周一为界）/ 每月 / 不重置**。
  - **一键套用预设模板**：顶部「模板」提供「自媒体日更 / 独立开发 / 学习与健康」三套双语预设，同时填充目标与追踪项（支持 4.5 秒撤销）。
  - **跨周期自动归档**：按每项各自周期在本地时间跨期时自动归档快照至 `history`（保留最新 90 条周期记录）并清零当前计数。
- **「天数追踪」（正计时 + 倒计时）**：
  - 支持自定义标题、分类与 6 色标识，基于 `Date.UTC` 整日差精准计算：`Day N`（支持暂停锁定/恢复重锚）或倒计时（`剩 N 天 / 就是今天 / 已过 N 天`）。
  - 支持单条归档并收进底部「已归档 (N)」折叠区，解锁态可随时恢复或删除（均带 4.5 秒撤销）。
- **待办手动归档 + 每月定时自动归档**：
  - 支持待办单条归档、底部「归档已完成」/ 设置页「立即归档已完成」批量收起（4.5 秒撤销），并可在顶部日历「回顾」中按日/周/月查看与恢复。
  - 设置页「自动归档」支持开关、每月 1–31 日（大小月按月末截断）与 `HH:mm` 设定，锁定态照常执行。
- **首次使用 3 步新手教程 & 双通道无 403 更新检测**：
  - 首次打开自动弹出 3 步引导（支持 `中文 / EN` 快切、第 3 步一键「解锁并选模板」）。
  - 设置页「版本与更新」通过 GitHub Raw + jsDelivr 双静态通道检测新版本，发现新版可直接在软件内拉取 `.zip` 安装包或复制直链；支持随时关闭启动检测恢复 100% 离线模式。
- **纯本地存储与高效交互**：
  - 支持收起为精简横栏、子步骤拆解、图片附件（`Ctrl+V` 粘贴与拖拽排序）、四档字号（含视障放大模式）、系统托盘与 `Ctrl+Alt+L` 全局呼出锁定/解锁热键。
  - 所有数据仅保存在本地 `todos.json` 与 `images/`，无任何账号或云上传。

---

### 快速开始（Releases 下载运行）

1. 在下方版本表格中下载对应绿色压缩包（推荐最新版 `BlueTodo-Monitor-v1.6.0.zip`）；
2. 解压到任意固定目录；
3. 双击运行 `BlueTodo.exe`（需 Windows 10/11 及系统自带 Microsoft Edge WebView2 Runtime）；
4. 首次打开会弹出 **3 步新手教程**（右上角可直接切换中文 / English）；平时保持锁定即可勾选与 `+`/`−` 打卡，点击右上角 **解锁编辑** 或按 `Ctrl+Alt+L` 即可自由编辑。

#### 版本选择与历史下载

| 版本 | 定位说明 | 核心功能摘要 | Release 详情 | 绿色包直接下载 |
|---|---|---|---|---|
| **v1.6.0** | **最新推荐** | 全界面 **中英双语版本**（系统语言自动检测 + 设置/引导页一键切换 + 双语预设模板与更新摘要） | [查看说明](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/tag/v1.6.0) | [BlueTodo-Monitor-v1.6.0.zip](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/download/v1.6.0/BlueTodo-Monitor-v1.6.0.zip) |
| **v1.5.1** | 单语更新版 | 在 v1.5.0 基础上新增双通道免限流更新检测 + 软件内一键下载新版压缩包（仅简体中文） | [查看说明](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/tag/v1.5.1) | [BlueTodo-Monitor-v1.5.1.zip](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/download/v1.5.1/BlueTodo-Monitor-v1.5.1.zip) |
| **v1.5.0** | 完整离线版 | 通用自定义「每日目标」+「天数追踪」（正/倒计时与归档）+ 待办手动/每月自动归档 + 3 步引导 | [查看说明](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/tag/v1.5.0) | [BlueTodo-Monitor-v1.5.0.zip](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/download/v1.5.0/BlueTodo-Monitor-v1.5.0.zip) |
| **v1.4.0** | 初版精简版 | 专注推特每日输出计数 + 项目开发天数追踪，适合只需要极简界面的用户 | [查看说明](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/tag/v1.4.0) | [BlueTodo-Monitor-v1.4.0.zip](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/download/v1.4.0/BlueTodo-Monitor-v1.4.0.zip) |

- 📦 [查看全部历史版本](https://github.com/bray8en-ux/BlueTodo-Monitor/releases) · 📝 [完整更新日志 (CHANGELOG.md)](CHANGELOG.md)
- ⚠️ **升级 / 回退提示**：从旧版本升级至 `v1.6.0` 解压覆盖程序目录即可（自动保留并无损迁移本地 `todos.json`）；跨版本回退前请先备份本地 `todos.json`。

---

<a id="english"></a>

## English

### Credits & License

Incremental open-source edition built upon the original **BlueTodo 1.3.5** with permission from the original author.

- Original author credit: **andrew**
- License: [MIT License](LICENSE)

---

### Key Features (v1.6.0)

- **Complete English / Chinese Bilingual Support (`state.lang`, New in v1.6.0)**:
  - **Smart Auto-Detection**: Brand-new launches automatically match your system locale (`zh` or `en`), while existing users upgrading from `v1.4.x` / `v1.5.x` keep Chinese by default.
  - **Instant Live Switching**: Switch between `简体中文` and `English` anytime in **Settings** or directly from the `中文 / EN` pill in the 3-step onboarding modal. Unmodified default tags and section titles translate seamlessly while custom names stay untouched.
- **Lock-Safe Mode & 1-Tap `+/-` Counting**: Stays pinned and locked by default to prevent misclicks, while keeping checkboxes, tag filters, panel folding, and goal `+/-` counter buttons interactive at all times.
- **Customizable Daily & Periodic Goals**:
  - Edit section titles, units, custom increment steps, 6 color labels, and 4 independent reset cycles (**Daily / Weekly / Monthly / No Reset**), with 4.5s **Undo** on delete.
  - **1-Click Presets**: Pick from *Creator Daily*, *Indie Dev*, or *Study & Health* templates in both languages to populate goals and day trackers at once.
  - **Automatic Period Rollovers**: Snapshots goal progress to `history` (up to 90 entries) and resets counters cleanly across days/weeks/months in local time.
- **Day Trackers (Count-Up & Countdown)**:
  - Track streaks (`Day N` with Pause/Resume re-anchoring) or milestones (`Nd left / Today / Nd past`), plus foldout archiving (`Archived (N)`).
- **Manual & Scheduled Auto-Archiving**:
  - Archive single tasks or batch-archive completed tasks with 4.5s **Undo**, and restore anytime inside **History** (Calendar, Weekly, and Monthly summaries with text export).
  - Configure a monthly **Auto-Archive** day (1–31, clamping to shorter months) and time (`HH:mm`), running even when locked.
- **GitHub Dual-Channel Release Updater**:
  - Checks `CHANGELOG.md` via static mirrors (`raw.githubusercontent.com` + `cdn.jsdelivr.net`, zero GitHub API rate-limit errors) and lets you download release `.zip` packages or turn off startup checks for 100% offline use.
- **Pure Local Privacy & Desktop Ergonomics**:
  - Compact horizontal bar mode, subtasks, pasted image attachments (`Ctrl+V` & drag reorder), 4 font scales (up to ~2x Accessibility XL), system tray minimization, and global hotkey `Ctrl+Alt+L`.
  - All data stays local in `todos.json` and `images/`—no account, telemetry, or cloud sync required.

---

### Quick Start & Downloads

1. Download the latest portable archive from the table below (`BlueTodo-Monitor-v1.6.0.zip` recommended).
2. Extract it into any permanent folder.
3. Run `BlueTodo.exe` (Windows 10/11 + Microsoft Edge WebView2 Runtime).
4. On first launch, use the **3-step Quick Tutorial** (or toggle `中文 / EN` in the top-right corner). Keep **Locked** to safely check tasks and increment goals, or click **Unlock** / press `Ctrl+Alt+L` to edit.

| Release | Notes | Highlights | Release Page | Direct Download |
|---|---|---|---|---|
| **v1.6.0** | **Recommended** | Full **Bilingual UI (EN / ZH)** with OS auto-detection, live Settings/Onboarding language switch, bilingual presets & release notes | [Release v1.6.0](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/tag/v1.6.0) | [BlueTodo-Monitor-v1.6.0.zip](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/download/v1.6.0/BlueTodo-Monitor-v1.6.0.zip) |
| **v1.5.1** | Updater Edition | Added dual-channel GitHub update checker & in-app `.zip` downloader (Simplified Chinese UI) | [Release v1.5.1](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/tag/v1.5.1) | [BlueTodo-Monitor-v1.5.1.zip](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/download/v1.5.1/BlueTodo-Monitor-v1.5.1.zip) |
| **v1.5.0** | Offline Full | Generic Daily Goals + Day Trackers (Up/Down/Archive) + Manual & Monthly Auto-Archive + 3-Step Guide | [Release v1.5.0](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/tag/v1.5.0) | [BlueTodo-Monitor-v1.5.0.zip](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/download/v1.5.0/BlueTodo-Monitor-v1.5.0.zip) |
| **v1.4.0** | Minimal Edition | Initial version focused on Twitter daily counters & project day trackers | [Release v1.4.0](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/tag/v1.4.0) | [BlueTodo-Monitor-v1.4.0.zip](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/download/v1.4.0/BlueTodo-Monitor-v1.4.0.zip) |

- 📦 [All Releases](https://github.com/bray8en-ux/BlueTodo-Monitor/releases) · 📝 [Full Changelog (CHANGELOG.md)](CHANGELOG.md)
- ⚠️ **Upgrade Tip**: Extract the new archive over your existing folder—your local `todos.json` and `images/` will be preserved and migrated losslessly. Always back up `todos.json` before downgrading.

---

## 本地前端二次开发 / Local Development

前端源码位于 [`app/web/`](app/web/)，采用**纯原生 HTML + CSS + ES5 JavaScript**，零构建工具依赖：  
The UI layer lives in [`app/web/`](app/web/) using **vanilla HTML + CSS + ES5 JavaScript** with zero build steps:

```text
BlueTodo/
├── app/
│   ├── BlueTodo.exe                      # Windows WinForms + WebView2 桌面宿主
│   ├── Microsoft.Web.WebView2.*.dll      # WebView2 runtime dependencies
│   ├── WebView2Loader.dll
│   ├── web/                              # Frontend source (edit & restart to apply)
│   │   ├── index.html                    # Layout, i18n markers, monitor & onboarding mounts
│   │   ├── styles.css                    # Blue/white theme, .bt-mon-* & .bt-onb-* styles
│   │   └── app.js                        # Bilingual dictionary, state migration, monitors & updater
│   └── 使用说明.txt
├── docs/
│   ├── banner.png                        # Bilingual promotional banner
│   ├── preview-main.png                  # Simplified Chinese 2x UI preview
│   ├── preview-main-en.png               # English 2x UI preview
│   └── preview-compact.png               # Compact bar 2x preview
├── CHANGELOG.md
├── LICENSE
└── README.md
```

### 调试方式 / Debugging
1. **Desktop Host**：编辑 `app/web/` 下的文件后重启 `app/BlueTodo.exe` 即可生效 / Edit files under `app/web/` and relaunch `app/BlueTodo.exe`.
2. **Browser Preview**：静态服务器打开 `app/web/index.html`（无宿主时自动使用 `localStorage['bluetodo.state.v1']`，支持 `?demo=1&lang=en` / `?demo=1&lang=zh`）/ Serve `app/web/index.html` via any HTTP server (`?demo=1&lang=en` or `?demo=1&lang=zh`).
