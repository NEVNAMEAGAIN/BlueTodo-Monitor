# BlueTodo Monitor · 桌面悬浮待办、每日目标打卡与天数追踪

> A lightweight, offline-first Windows floating desktop todo widget (WinForms + WebView2) enhanced with **Customizable Daily/Periodic Goals**, **Day Count-Up & Countdown Trackers**, **Scheduled Auto-Archiving**, and a **3-Step Onboarding Guide**. Zero cloud dependency, lock-safe quick counting, and instant compact bar mode.

<p align="center">
  <img src="docs/banner.png" alt="BlueTodo Monitor 宣传封面" width="100%" />
</p>

<p align="center">
  <img src="docs/preview-compact.png" alt="BlueTodo Monitor v1.5.0 横栏收起模式预览" width="380" />
</p>

<details>
  <summary align="center">点击展开查看主界面 1:1 高清大图</summary>
  <br />
  <p align="center">
    <img src="docs/preview-main.png" alt="BlueTodo Monitor v1.5.0 主面板预览" width="380" />
  </p>
</details>

---

## 致谢与授权说明

本项目基于原版 **BlueTodo 1.3.5** 进行二次增量开发，已获原作者授权开源。

- 原版项目与作者致谢：andrew
- 本项目开源协议：[MIT License](LICENSE)

---

## v1.5.0 核心亮点

- **锁定态防误触 + 一键 `+`/`−` 计数**：桌面默认置顶并处于「锁定」状态，隐藏增删改入口防止误触；同时保留待办勾选、标签筛选、监控面板折叠与目标 `+`/`−` 按钮直点，高频操作零阻力。
- **通用「每日目标」监控**：
  - 解锁后支持修改区块标题，自由新增/编辑/删除目标项（删除支持 4.5 秒「撤销」兜底）。
  - 支持分类名称、6 色标识、自定义单位（如 条/小时/分钟/杯）、自定义步长（正整数，如每次 `+15`）以及 4 种独立重置周期：**每日 / 每周（周一为界）/ 每月 / 不重置**。
  - **一键套用预设模板**：顶部「模板」提供「自媒体日更 / 独立开发 / 学习与健康」三套现成配置，同时填充目标与追踪项（支持 4.5 秒撤销）。
  - **跨周期自动归档**：按每项各自周期在本地时间跨期时自动归档快照至 `history`（保留最新 90 条周期记录）并清零当前计数。
- **「天数追踪」（正计时 + 倒计时）**：
  - 支持自定义标题、分类与 6 色标识，基于 `Date.UTC` 整日差精准计算：
    - **正计时**：自动展示 `Day N`（未开始显示 `Day 0`，当天为 `Day 1`），支持「暂停 / 恢复」无缝重锚天数；
    - **倒计时**：自动展示 `剩 N 天 / 就是今天 / 已过 N 天`。
  - 支持单条归档（正计时冻结当前天数）并收进底部「已归档 (N)」折叠区，解锁态可随时恢复或删除（均带 4.5 秒撤销）。
- **待办手动归档 + 每月定时自动归档**：
  - 解锁后支持点击待办操作栏小盒子图标单条归档，或通过底部「归档已完成」/ 设置页「立即归档已完成」批量收起（均支持 4.5 秒「撤销」）。
  - 设置页新增「自动归档」卡片：支持开关、自定义每月 1–31 日（大小月自动按当月最后一天截断）与 `HH:mm` 时间、实时预览下次归档时间，锁定态下照常执行并在启动/获焦/定时轮询时补触发（撤销仅还原待办，不重复触发）。
  - 所有归档待办均保留在顶部日历「回顾」中，可按日/周/月查看并随时恢复。
- **首次使用 3 步新手教程 + 零门槛空状态引导**：
  - 首次打开自动弹出 3 步引导（锁定与解锁、目标与天数追踪、手动与自动归档），第 3 步支持直接「解锁并选模板」；设置页顶部可随时「重新查看」。
  - 监控区空状态自带引导文案与快捷按钮（一键解锁或直达模板选择）。
- **内置新版本检测与一键下载（v1.5.1 新增）**：
  - 设置页提供「版本与更新」卡片，采用 GitHub Raw + jsDelivr 双静态通道检测新版本（无 403 限流），发现新版可在软件内直接触发 `.zip` 下载或一键复制直链；支持随时关闭启动检测恢复 100% 离线模式。
- **低侵入悬浮与本地数据安全**：
  - 支持一键收起为精简横栏、子步骤拆解、图片附件（`Ctrl+V` 粘贴与拖拽排序）、四档字号（含视障放大模式）、系统托盘与开机自启。
  - **纯本地存储、无账号**：所有待办与监控数据仅保存在本地 `todos.json` 与 `images/`，支持便携迁移；兼容从 v1.4.0 无损自动迁移。
  - **全局快捷键**：默认 `Ctrl+Alt+L` 全局一键呼出并切换解锁/锁定（应用内支持 `Ctrl+L`、`Ctrl+N`、`Esc`）。

---

## 快速开始（Releases 下载运行）

1. 在下方版本表格中选择并下载对应压缩包（推荐最新版 `BlueTodo-Monitor-v1.5.1.zip`）；
2. 解压到任意固定目录；
3. 双击运行 `BlueTodo.exe`（需 Windows 10/11 及系统自带的 Microsoft Edge WebView2 Runtime）；
4. 首次打开会弹出 **3 步新手教程**（30 秒看懂核心操作）；平时保持「锁定」状态即可直接勾选待办与点 `+`/`−` 打卡，点击右上角 **解锁编辑** 或按 `Ctrl+Alt+L` 即可自定义目标、追踪天数与编辑待办。

### 版本选择与历史下载

| 版本 | 定位说明 | 核心功能摘要 | Release 详情 | 绿色包直接下载 |
|---|---|---|---|---|
| **v1.5.1** | **最新推荐** | 在 v1.5.0 基础上新增双通道免限流更新检测 + 软件内一键下载新版压缩包（可关闭联网） | [查看说明](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/tag/v1.5.1) | [BlueTodo-Monitor-v1.5.1.zip](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/download/v1.5.1/BlueTodo-Monitor-v1.5.1.zip) |
| **v1.5.0** | 完整离线版 | 通用自定义「每日目标」+「天数追踪」（正/倒计时与归档）+ 待办手动/每月自动归档 + 3 步新手引导 | [查看说明](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/tag/v1.5.0) | [BlueTodo-Monitor-v1.5.0.zip](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/download/v1.5.0/BlueTodo-Monitor-v1.5.0.zip) |
| **v1.4.0** | 初版精简版 | 专注推特每日输出计数 + 项目开发天数追踪，适合只需要极简界面的用户 | [查看说明](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/tag/v1.4.0) | [BlueTodo-Monitor-v1.4.0.zip](https://github.com/bray8en-ux/BlueTodo-Monitor/releases/download/v1.4.0/BlueTodo-Monitor-v1.4.0.zip) |

- 📦 [查看全部历史版本](https://github.com/bray8en-ux/BlueTodo-Monitor/releases) · 📝 [完整更新日志 (CHANGELOG.md)](CHANGELOG.md)
- ⚠️ **升级 / 回退提示**：从 `v1.4.0` / `v1.5.0` 升级至 `v1.5.1` 解压覆盖程序目录即可（自动保留并无损迁移本地 `todos.json`）；跨版本切换或回退旧版前，请先备份本地 `todos.json`。

---

## 本地前端二次开发

本仓库的界面与业务逻辑位于 [`app/web/`](app/web/)，采用**纯原生 HTML + CSS + ES5 JavaScript**，无任何打包构建工具依赖：

```text
BlueTodo/
├── app/
│   ├── BlueTodo.exe                      # Windows WinForms + WebView2 桌面宿主
│   ├── Microsoft.Web.WebView2.*.dll      # WebView2 运行时依赖
│   ├── WebView2Loader.dll
│   ├── web/                              # 前端源码（直接修改即生效）
│   │   ├── index.html                    # 页面结构、监控容器与新手引导挂载点
│   │   ├── styles.css                    # 蓝白主题、.bt-mon-* 与 .bt-onb-* 隔离样式
│   │   └── app.js                        # 状态持久化、跨期/自动归档与交互逻辑
│   └── 使用说明.txt
├── docs/
│   ├── banner.png                        # 仓库顶部 16:9 宣传横幅封面
│   ├── preview-main.png                  # 主面板 2x 高清预览图
│   └── preview-compact.png               # 横栏模式 2x 高清预览图
├── CHANGELOG.md
├── LICENSE
└── README.md
```

### 调试方式
1. **桌面实机调试**：直接编辑 `app/web/` 下的文件，重启 `app/BlueTodo.exe` 即可生效。
2. **浏览器快速预览**：用任意静态服务器或直接打开 `app/web/index.html`（无宿主时自动回退至 `localStorage['bluetodo.state.v1']` 持久化，支持 `?demo` 预览模式）。

> **开发注意**：新增 UI 样式请继续使用 `.bt-mon-*` / `.bt-onb-*` 等独立前缀隔离；前端逻辑保持纯 ES5 语法、禁止 `toISOString()` 并使用 `esc()` 转义用户输入，且切勿将个人的 `todos.json` 与 `images/` 提交到版本库。
