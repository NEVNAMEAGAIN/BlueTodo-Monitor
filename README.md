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

### 核心功能亮点（v1.7.0）

- **双布局自由切换（v1.7.0 新增）**：
  - **上下分栏（默认）**：筛选栏 + 添加输入框 + 待办列表紧贴占上半区主视觉；目标与追踪沉到底部，以 `1px` 极细分割线隔开，展开最高 `40vh` 并独立滚动，保留标题栏一键折叠记忆。
  - **双页切换**：设置页「界面布局」可一键切为顶部两段式胶囊 Tab（「待办清单 (未完成数)」与「目标与追踪 (条目总数)」），切至追踪页时自动完整展开，互不干扰。
- **监控区去套娃极简重构（v1.7.0 新增）**：
  - 移除面板外框、分组框与条目卡片的多层边框与阴影，改为全宽极简平铺布局；目标与追踪条目字号在四档缩放下均与上方待办完全统一。
  - 解锁态将原「模板 / + 目标 / + 追踪」收拢为唯一 **「+ 新建 ▾」** 菜单，行内默认仅留核心进度与 `+`（锁定态悬停显露 `−`），编辑、暂停/恢复、归档、删除收进右侧 **「···」** 弹出菜单。
- **全界面中英双语（`state.lang`，v1.6.0 起支持）**：
  - **自动识别 & 即时切换**：全新启动按系统语言自动选择 **简体中文 / English**；老版本历史数据默认保持中文；可在设置页或新手教程右上角一键实时切换，未自定义的默认标签与标题自动跟随。
  - **全链路本地化**：覆盖主界面、双布局切换、预设模板、日历/周/月回顾与总结文本导出、提示气泡及更新日志要点提取。
- **锁定态防误触 + 一键 `+`/`−` 计数**：桌面默认置顶并处于「锁定」状态，隐藏编辑入口防止误触；同时保留待办勾选、标签筛选、监控折叠与目标快捷打卡。
- **通用「每日目标」&「天数追踪」监控**：
  - 每日目标支持分类、6 色标识、单位、步长及 4 种周期（**每日 / 每周 / 每月 / 不重置**）跨期自动归档快照（保留最新 90 条周期记录），内置三套双语预设模板。
  - 天数追踪支持正计时（`Day N`，可暂停冻结/恢复重锚）与倒计时（`剩 N 天 / 就是今天 / 已过 N 天`）及单条归档 foldout。
- **待办手动/定时自动归档 & 新手引导 & 双通道更新**：
  - 支持待办单条/批量归档（4.5 秒「撤销」）、每月 `1–31` 日 `HH:mm` 定时自动归档、3 步新手教程及 GitHub Raw + jsDelivr 双通道免限流更新检测。
- **纯本地存储与高效交互**：
  - 支持收起为精简横栏、子步骤拆解、图片附件（`Ctrl+V` 粘贴与拖拽排序）、四档字号（含 2 倍视障放大模式）、系统托盘与 `Ctrl+Alt+L` 全局热键；数据仅保存在本地 `todos.json` 与 `images/`。

---

### 快速开始（Releases 下载运行）

1. 在下方版本表格中下载对应绿色压缩包（推荐最新版 `BlueTodo-Monitor-v1.7.0.zip`）；
2. 解压到任意固定目录；
3. 双击运行 `BlueTodo.exe`（需 Windows 10/11 及系统自带 Microsoft Edge WebView2 Runtime）；
4. 首次打开会弹出 **3 步新手教程**（右上角可直接切换中文 / English）；平时保持锁定即可勾选与打卡，点击右上角 **解锁编辑** 或按 `Ctrl+Alt+L` 即可自由编辑，在 **设置 → 界面布局** 中可随时切换「上下分栏 / 双页切换」。

#### 版本选择与历史下载

| 版本 | 定位说明 | 核心功能摘要 | Release 详情 | 绿色包直接下载 |
|---|---|---|---|---|
| **v1.7.0** | **最新推荐** | **双布局重构**（上下分栏默认 + 双页切换可选）+ 监控区 **去套娃极简重构**、统一 `+ 新建 ▾` / `···` 菜单与四档字号对齐（中英双语） | [查看说明](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/tag/v1.7.0) | [BlueTodo-Monitor-v1.7.0.zip](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/download/v1.7.0/BlueTodo-Monitor-v1.7.0.zip) |
| **v1.6.0** | 经典双语版 | 全界面 **中英双语版本**（系统语言自动检测 + 设置/引导页一键切换 + 双语预设模板与更新摘要） | [查看说明](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/tag/v1.6.0) | [BlueTodo-Monitor-v1.6.0.zip](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/download/v1.6.0/BlueTodo-Monitor-v1.6.0.zip) |
| **v1.5.1** | 单语更新版 | 在 v1.5.0 基础上新增双通道免限流更新检测 + 软件内一键下载新版压缩包（仅简体中文） | [查看说明](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/tag/v1.5.1) | [BlueTodo-Monitor-v1.5.1.zip](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/download/v1.5.1/BlueTodo-Monitor-v1.5.1.zip) |
| **v1.5.0** | 完整离线版 | 通用自定义「每日目标」+「天数追踪」（正/倒计时与归档）+ 待办手动/每月自动归档 + 3 步引导 | [查看说明](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/tag/v1.5.0) | [BlueTodo-Monitor-v1.5.0.zip](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/download/v1.5.0/BlueTodo-Monitor-v1.5.0.zip) |
| **v1.4.0** | 初版精简版 | 专注推特每日输出计数 + 项目开发天数追踪，适合只需要极简界面的用户 | [查看说明](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/tag/v1.4.0) | [BlueTodo-Monitor-v1.4.0.zip](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/download/v1.4.0/BlueTodo-Monitor-v1.4.0.zip) |

- 📦 [查看全部历史版本](https://github.com/bray8en-ux/BlueTodo-Monitor/releases) · 📝 [完整更新日志 (CHANGELOG.md)](CHANGELOG.md)
- ⚠️ **升级 / 回退提示**：从旧版本升级至 `v1.7.0` 解压覆盖程序目录即可（自动保留并无损迁移本地 `todos.json`）；跨版本回退前请先备份本地 `todos.json`。

---

<a id="english"></a>

## English

### Credits & License

Incremental open-source edition built upon the original **BlueTodo 1.3.5** with permission from the original author.

- Original author credit: **andrew**
- License: [MIT License](LICENSE)

---

### Key Features (v1.7.0)

- **Dual-Layout Modes (New in v1.7.0)**:
  - **Split View (Default)**: Keeps the filter bar, quick-add input, and task list unified at the top, while docking **Daily Goals & Day Trackers** cleanly at the bottom (`max-height: 40vh` with independent scrolling and 1-click header collapse).
  - **Tabbed View**: Toggle in **Settings → Layout** to display two segmented top tabs (**Tasks (N)** & **Goals & Trackers (N)**) for distraction-free focus and full-height tracking.
- **Flat Monitor Decluttering & Progressive Disclosure (New in v1.7.0)**:
  - Removed nested card borders and shadows in favor of flat edge-to-edge hairlines; aligned monitor item font sizes across all 4 font scales (including 2x Accessibility XL) with the task list above.
  - Unified unlocked creation into a single **+ New ▾** menu and tucked Edit, Pause/Resume, Archive, and Delete actions into per-row **···** popovers (with hover-reveal `−` for locked daily goals).
- **Complete English / Chinese Bilingual Support (`state.lang`, since v1.6.0)**:
  - **Smart Auto-Detection & Live Switching**: Brand-new launches automatically match your system locale (`zh` or `en`), while upgrades from `v1.4.x` / `v1.5.x` keep Chinese by default. Switch anytime in **Settings** or from the `中文 / EN` pill in onboarding.
- **Lock-Safe Mode, Goals & Day Trackers**:
  - Stays pinned and locked by default while keeping task checks, tag filters, panel collapse, and goal `+` / `−` counters interactive.
  - Customizable cycles (**Daily / Weekly / Monthly / No Reset**), 1-click bilingual presets, `Day N` / Countdown trackers with Pause/Resume & Archive foldout, manual & monthly **Auto-Archive**, and a dual-channel GitHub Release updater (`raw.githubusercontent.com` + `cdn.jsdelivr.net`).
- **Pure Local Privacy & Desktop Ergonomics**:
  - Compact horizontal bar mode, subtasks, pasted image attachments (`Ctrl+V` & drag reorder), 4 font scales, system tray minimization, and global hotkey `Ctrl+Alt+L`. All data stays local in `todos.json` and `images/`.

---

### Quick Start & Downloads

1. Download the latest portable archive from the table below (`BlueTodo-Monitor-v1.7.0.zip` recommended).
2. Extract it into any permanent folder.
3. Run `BlueTodo.exe` (Windows 10/11 + Microsoft Edge WebView2 Runtime).
4. On first launch, use the **3-step Quick Tutorial** (`中文 / EN` toggle in the top-right corner). Keep **Locked** to safely check tasks and tap counters, click **Unlock** / press `Ctrl+Alt+L` to edit, and switch between Split / Tabbed views anytime in **Settings → Layout**.

| Release | Notes | Highlights | Release Page | Direct Download |
|---|---|---|---|---|
| **v1.7.0** | **Recommended** | **Dual-Layout Refactor** (Split default + Tabbed view), **Flat Monitor Slimming**, unified **+ New ▾** / **···** menus & aligned 4-tier typography | [Release v1.7.0](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/tag/v1.7.0) | [BlueTodo-Monitor-v1.7.0.zip](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/download/v1.7.0/BlueTodo-Monitor-v1.7.0.zip) |
| **v1.6.0** | Bilingual Edition | Full **Bilingual UI (EN / ZH)** with OS auto-detection, live Settings/Onboarding language switch, bilingual presets & release notes | [Release v1.6.0](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/tag/v1.6.0) | [BlueTodo-Monitor-v1.6.0.zip](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/download/v1.6.0/BlueTodo-Monitor-v1.6.0.zip) |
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
