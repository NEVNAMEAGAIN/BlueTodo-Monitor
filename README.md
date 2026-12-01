# BlueTodo Monitor · 桌面悬浮待办与每日输出监控

> A lightweight, offline-first Windows floating desktop todo widget (WinForms + WebView2) enhanced with **Daily X/Twitter Output Tracking** and **Multi-Project Dev Day Monitoring**. Zero cloud dependency, lock-safe quick counting, and instant compact bar mode.

<p align="center">
  <img src="docs/preview-main.png" alt="BlueTodo Monitor 主面板预览" width="380" />
</p>

<p align="center">
  <img src="docs/preview-compact.png" alt="BlueTodo Monitor 横栏收起模式预览" width="380" />
</p>

---

## 致谢与授权说明

本项目基于原版 **BlueTodo 1.3.5** 进行二次增量开发，已获原作者授权开源。

- 原版项目与作者致谢：andrew
- 本项目开源协议：[MIT License](LICENSE)

---

## 核心亮点

- **锁定态防误触 + 一键 `+`/`−` 计数**：桌面默认置顶并处于「锁定」状态，隐藏增删改入口防止误触；同时保留待办勾选、标签筛选、监控面板折叠与推特输出 `+`/`−` 按钮直点，高频操作零阻力。
- **推特每日输出监控**：
  - 默认内置「发帖数 (`0/3`)」与「评论数 (`0/5`)」，解锁后支持自由新增、修改或删除自定义目标项（删除支持 4.5 秒「撤销」兜底）。
  - 实时展示 `当前数 / 目标数`，计数为 0 时自动禁用 `−` 按钮，达标自动呈现青绿色高亮与对勾徽标。
  - **本地跨天自动归档**：严格基于本机本地日期（`YYYY-MM-DD`）判定跨零点，自动将前一日计数快照归档至 `history`（按日期排序保留最新 90 天）并将今日计数归零，长期挂机不漏算。
- **多项目开发天数追踪**：
  - 支持同时跟踪多个项目，基于 `Date.UTC` 整日差公式自动展示 `Day N`（未到开始日期显示 `Day 0`，当天为 `Day 1`）。
  - 支持「进行中 / 已暂停」切换：暂停后锁定当前天数停止递增；恢复后自动重锚开始日期无缝续算，且删除同样支持撤销。
- **低侵入悬浮与完整待办体验**：
  - 支持一键收起为精简横栏，展开后监控区自带高度上限与独立滚动，不撑爆原有待办列表。
  - 保留原版全部能力：子步骤拆解、图片附件（`Ctrl+V` 粘贴与拖拽排序）、按天/月/周历史回顾、四档字号（含视障放大模式）、系统托盘与开机自启。
- **纯本地、不联网、无账号**：所有数据仅保存在本地 JSON（`todos.json` + `images/`），支持便携数据随文件夹迁移。
- **全局快捷键**：默认 `Ctrl+Alt+L` 全局一键呼出并切换解锁/锁定（应用内支持 `Ctrl+L`、`Ctrl+N`、`Esc`）。

---

## 快速开始（Releases 下载运行）

1. 前往本仓库 **Releases** 页面下载最新压缩包 `BlueTodo-Monitor-v1.4.0.zip`；
2. 解压到任意固定目录；
3. 双击运行 `BlueTodo.exe`（需 Windows 10/11 及系统自带的 Microsoft Edge WebView2 Runtime）；
4. 首次打开默认为「锁定」状态，可直接点击推特监控的 `+`/`−` 计数；点击右上角 **解锁编辑** 或按 `Ctrl+Alt+L` 即可添加待办、自定义监控目标与跟踪项目。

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
│   │   ├── index.html                    # 页面结构与监控容器
│   │   ├── styles.css                    # 蓝白主题与 .bt-mon-* 隔离样式
│   │   └── app.js                        # 状态持久化、跨天归档与交互逻辑
│   └── 使用说明.txt
├── docs/
│   ├── preview-main.png                  # 主面板 2x 高清预览图
│   └── preview-compact.png               # 横栏模式 2x 高清预览图
├── LICENSE
└── README.md
```

### 调试方式
1. **桌面实机调试**：直接编辑 `app/web/` 下的文件，重启 `app/BlueTodo.exe` 即可生效。
2. **浏览器快速预览**：用任意静态服务器或直接打开 `app/web/index.html`（无宿主时自动回退至 `localStorage['bluetodo.state.v1']` 持久化，支持 `?demo` 预览模式）。

> **开发注意**：新增 UI 样式请继续使用 `.bt-mon-*` 等独立前缀隔离；前端逻辑保持纯 ES5 语法以确保 WebView2 最佳兼容性，并确保切勿将个人的 `todos.json` 与 `images/` 提交到版本库。
