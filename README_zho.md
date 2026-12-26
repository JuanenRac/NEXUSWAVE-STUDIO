<!-- =============================================================================
NEXUSWAVE-STUDIO
Copyright (C) JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
GPL-3.0-or-later - see LICENSE
============================================================================= -->

<p align="center">
  <img src="images/NEXUSWAVE_BANNER.svg" alt="NEXUSWAVE-STUDIO banner" width="100%">
</p>

# NEXUSWAVE-STUDIO

<p align="center">
  <a href="README.md">English</a> |
  <a href="README_spa.md">Español</a> |
  <a href="README_deu.md">Deutsch</a> |
  <a href="README_fra.md">Français</a> |
  <a href="README_ita.md">Italiano</a> |
  <a href="README_jpn.md">日本語</a> |
  <b>简体中文</b> |
  <a href="README_por.md">Português</a>
</p>

### NEXUSWAVE 网页控制台

<p align="center">
  <img src="https://img.shields.io/badge/License-GPL--3.0--or--later-0284c7.svg" alt="License">
  <img src="https://img.shields.io/badge/Version-0.1.0-1d4ed8.svg" alt="Version">
  <img src="https://img.shields.io/badge/Maturity-scaffolding-94a3b8.svg" alt="Maturity">
</p>

---

**现状：** 版本 0.1.0。目前已有音频链的首批部分、可选账户和默认关闭的更新功能，仅经过自动化测试和仿真验证；下列其余功能为计划内容。尚未在真实硬件上进行任何测试。

| | |
|---|---|
| 测试 | 152 (`node --test`) |

## 概述

NEXUSWAVE 是用于生成、处理、分发、监测和控制模拟调频广播的模块化平台，由节点、子系统和工具组成。它处理 MPX 基带信号，不产生也不放大射频。

通过服务器管理一个或多个节点的浏览器控制台，节点保持自治。目前显示服务器状态和节点列表。 还有音频链视图，按设置文件中设定的间隔从服务器读取（默认五秒，绝不低于一秒），服务器模拟的数值会标注为模拟；API 错误带有 HTTP 状态和服务器错误码。目前仅在无界面浏览器中打开过，用于截取下方图片。若服务器要求读取令牌，它会向使用者索取，并且只保存在页面内存中。提供账户面板（登录可选双重验证；按角色管理账户、查看审计日志、保存或恢复加密备份）和面向管理员的更新面板，使用更新面板需先在服务器上开启更新（默认关闭）。配色主题在页眉中选择。账户和更新面板尚未在浏览器中与服务器联调，主题中仅查看过品牌主题。RDS 编辑器检查电台设置并保存到文件；已登录的操作员、技术员或管理员还可以通过服务器将其发送到 RDS 节点。尚未在真实节点上试过发送。编辑器还支持节目类型名称、国家和语言代码、长节目名称、RadioText Plus 以及组顺序，并按输入内容绘制预览。显示当前告警及其历史（含八种语言的标题和处理建议），并允许有权限的角色确认告警。该面板尚未在浏览器中查看过。历史区域以图表显示服务器为每个节点保存的读数（15 分钟至 30 天），标记模拟值并可下载 CSV；仅用虚构和模拟读数试过。在发射机区域提供功率时间表；RDS 编辑器有从基础到完整以及 RDS2 的五种配置，自高级配置起可编辑节点的实时文本；播出页面包含静音时切换到备用音源的开关（开启前保持关闭）和可下载 CSV 的播出日志；还可设置服务器保留历史的时长。以上功能仅基于仿真运行，并需要带有这些路由的 NEXUSWAVE-SERVER。发射机区域还显示发射机节点上报的内容、手动发送功率设定值，并说明是什么使功率保持为零；播出区域提供可下载 CSV 的静音日志。仅用虚构的节点消息验证过，未接真实节点。其“系统”区域可通过二维码配对手机，并开关局域网中的服务器发现功能，两者出厂均关闭，由管理员更改。“发射机”区域在功率被限制到节点最大值时给出提示，对报告已过时的节点不再显示功率被保持。仅有自动化测试，未用手机试过。其 RDS 编辑器在“完整”配置档中还提供交通信息（TMC）和紧急警报（EWS），出厂关闭：服务器开关、需确认的测试或警报、生效期间在所有区域显示的提示、最长时间以及警报日志。未用任何接收机验证。管理员可以允许操作员从控制台发布紧急警报或测试（出厂关闭）。更新页面还可以升级本机的 Debian 软件包，并向节点发送已签名的固件；两者在开启前均关闭，且仅在仿真中试过。

## 界面截图

<p align="center">
  <img src="docs/screenshots/studio-dark.png" alt="带分区菜单和关键读数一览的控制台，深色外观（默认）。数据为模拟：服务器的模拟链和 NEXUSWAVE-TEST 发出的心跳。" width="80%">
</p>

<p align="center"><em>带分区菜单和关键读数一览的控制台，深色外观（默认）。数据为模拟：服务器的模拟链和 NEXUSWAVE-TEST 发出的心跳。</em></p>

<p align="center">
  <img src="docs/screenshots/studio-light.png" alt="同一界面的浅色外观（在页眉中选择），数据为模拟。" width="80%">
</p>

<p align="center"><em>同一界面的浅色外观（在页眉中选择），数据为模拟。</em></p>

<p align="center">
  <img src="docs/screenshots/studio-phone.png" alt="手机宽度下的显示，数据为模拟。" width="40%">
</p>

<p align="center"><em>手机宽度下的显示，数据为模拟。</em></p>

<p align="center">
  <img src="docs/screenshots/sign-in.png" alt="要求确认访问者身份的服务器登录界面。" width="70%">
</p>

<p align="center"><em>要求确认访问者身份的服务器登录界面。</em></p>

<p align="center">
  <img src="docs/screenshots/area-chain.png" alt="音频链分区：各节点以及主备链路，数据为模拟。" width="70%">
</p>

<p align="center"><em>音频链分区：各节点以及主备链路，数据为模拟。</em></p>

<p align="center">
  <img src="docs/screenshots/area-automation.png" alt="自动化分区，电平为模拟值。它只选择音源和配置。" width="70%">
</p>

<p align="center"><em>自动化分区，电平为模拟值。它只选择音源和配置。</em></p>

<p align="center">
  <img src="docs/screenshots/area-orders.png" alt="节点指令位于菜单末尾的独立分组。不提供启动发射机的操作。" width="70%">
</p>

<p align="center"><em>节点指令位于菜单末尾的独立分组。不提供启动发射机的操作。</em></p>

<p align="center">
  <img src="docs/screenshots/area-rds.png" alt="填入虚构设置的 RDS 编辑器及其内容预览。预览按输入内容绘制，并非接收机读数；不会发送任何内容。" width="70%">
</p>

<p align="center"><em>填入虚构设置的 RDS 编辑器及其内容预览。预览按输入内容绘制，并非接收机读数；不会发送任何内容。</em></p>

<p align="center">
  <img src="docs/screenshots/area-history.png" alt="节点读数历史，来自服务器的模拟音频链：所有数值均为模拟。" width="70%">
</p>

<p align="center"><em>节点读数历史，来自服务器的模拟音频链：所有数值均为模拟。</em></p>

<p align="center">
  <img src="docs/screenshots/area-emission.png" alt="播出：信号源状态、静音记录和警报记录（模拟数据）。" width="70%">
</p>

<p align="center"><em>播出：信号源状态、静音记录和警报记录（模拟数据）。</em></p>

<p align="center">
  <img src="docs/screenshots/area-transmitter.png" alt="发射机区域及其功率时间表。节点为模拟，不发射任何信号。" width="70%">
</p>

<p align="center"><em>发射机区域及其功率时间表。节点为模拟，不发射任何信号。</em></p>

<p align="center">
  <img src="docs/screenshots/area-system.png" alt="系统：数据保留、手机配对和服务器（开关出厂时关闭）。" width="70%">
</p>

<p align="center"><em>系统：数据保留、手机配对和服务器（开关出厂时关闭）。</em></p>

<p align="center">
  <img src="docs/screenshots/area-help.png" alt="帮助与关于：版本和链接。" width="70%">
</p>

<p align="center"><em>帮助与关于：版本和链接。</em></p>

<p align="center">
  <img src="docs/screenshots/accounts.png" alt="以为截图创建的管理员登录后的账户、备份和审计日志。日志时间已遮盖。" width="70%">
</p>

<p align="center"><em>以为截图创建的管理员登录后的账户、备份和审计日志。日志时间已遮盖。</em></p>

<p align="center">
  <img src="docs/screenshots/two-factor-setup.png" alt="启用第二因素验证。二维码和密钥已遮盖。" width="70%">
</p>

<p align="center"><em>启用第二因素验证。二维码和密钥已遮盖。</em></p>

<p align="center">
  <img src="docs/screenshots/two-factor-recovery-codes.png" alt="仅显示一次的恢复代码（此处已遮盖）。" width="70%">
</p>

<p align="center"><em>仅显示一次的恢复代码（此处已遮盖）。</em></p>

<p align="center">
  <img src="docs/screenshots/updates.png" alt="使用服务器模拟器的更新页面：为试验虚构的版本，已校验、等待安装。" width="70%">
</p>

<p align="center"><em>使用服务器模拟器的更新页面：为试验虚构的版本，已校验、等待安装。</em></p>

<p align="center">
  <img src="docs/screenshots/theme-nexuswave-light.png" alt="品牌浅色主题，数据为模拟。" width="70%">
</p>

<p align="center"><em>品牌浅色主题，数据为模拟。</em></p>

<p align="center">
  <img src="docs/screenshots/theme-forest.png" alt="Forest 主题，数据为模拟。" width="70%">
</p>

<p align="center"><em>Forest 主题，数据为模拟。</em></p>

<p align="center">
  <img src="docs/screenshots/theme-contrast-dark.png" alt="深色高对比度主题，数据为模拟。" width="70%">
</p>

<p align="center"><em>深色高对比度主题，数据为模拟。</em></p>

## 项目状态

🟢 已完成并验证 · 🟡 可用但有已知限制 · 🟠 部分完成或未验证 · 🔴 未完成

| 领域 | 状态 | 含义 |
|---|---|---|
| 软件 | 🟠 | 部分已编写：音频链状态、告警、读取令牌、账户和更新功能已编写，仅经过测试和仿真验证；其他计划功能尚未编写。 |
| 测试 | 🟠 | 使用合成数据和替身的自动化测试；未使用真实设备、真实代理或浏览器。 |
| 硬件 | 🔴 | 尚未在真实硬件上运行。 |
| 文档 | 🟠 | 八种语言的 README 和初步说明，将随代码扩充。 |

## 计划范围

- 节点与健康状况总览
- 带确认的配置与命令
- 八种语言和配色主题（浅色、深色、高对比度）

## 架构

<p align="center">
  <img src="images/architecture.svg" alt="NEXUSWAVE-STUDIO - 架构" width="100%">
</p>

主要组成部分: Overview, Node list, API client.

## 仓库结构

<p align="center">
  <img src="images/repository-structure.svg" alt="NEXUSWAVE-STUDIO - 仓库结构" width="100%">
</p>

## 快速开始

克隆仓库后运行检查和测试（需要 Python 3.11 或更高版本；其他工具取决于仓库所用语言）：

```bash
git clone https://github.com/JuanenRac/NEXUSWAVE-STUDIO.git
cd NEXUSWAVE-STUDIO
python tools/nexuswave_ci_validate.py
python tools/nexuswave_project_tool.py build-test .
```

## 基本规则

- 本仓库内容未在真实硬件上验证；结果来自文档、测试或模拟器。
- 关键保护由物理电路或独立控制器实现，任何角色或命令都不能取代；每个节点保持本地自治。
- 台架试验请使用假负载或不接射频级，并遵守所在国家的法律。

## 相关仓库

**NEXUSWAVE** 由相互独立的仓库组成。每个仓库有自己的版本、测试和 README，完整列表如下：

* **[NEXUSWAVE-DOCS](https://github.com/JuanenRac/NEXUSWAVE-DOCS)** - NEXUSWAVE 的文档、品牌与 README 生成器
* **[NEXUSWAVE-CORE](https://github.com/JuanenRac/NEXUSWAVE-CORE)** - NEXUSWAVE 的共享契约、模型与模式
* **[NEXUSWAVE-API](https://github.com/JuanenRac/NEXUSWAVE-API)** - NEXUSWAVE 带版本的 HTTP、WebSocket 与 MQTT 契约
* **[NEXUSWAVE-SDK](https://github.com/JuanenRac/NEXUSWAVE-SDK)** - NEXUSWAVE API 的客户端库
* **[NEXUSWAVE-TEST](https://github.com/JuanenRac/NEXUSWAVE-TEST)** - NEXUSWAVE 的模拟器、一致性向量与测试台
* **[NEXUSWAVE-AUDIO-DSP](https://github.com/JuanenRac/NEXUSWAVE-AUDIO-DSP)** - 可复用的 DSP 算法与 MPX、RDS 引擎
* **[NEXUSWAVE-FIRMWARE](https://github.com/JuanenRac/NEXUSWAVE-FIRMWARE)** - NEXUSWAVE 节点的通用嵌入式软件
* **[NEXUSWAVE-NODE-IP-MPX](https://github.com/JuanenRac/NEXUSWAVE-NODE-IP-MPX)** - IP 音频到立体声 MPX 与 RDS
* **[NEXUSWAVE-NODE-RDS](https://github.com/JuanenRac/NEXUSWAVE-NODE-RDS)** - RDS 生成节点
* **[NEXUSWAVE-NODE-AUDIO-PROCESSOR](https://github.com/JuanenRac/NEXUSWAVE-NODE-AUDIO-PROCESSOR)** - 音频处理与音源冗余节点
* **[NEXUSWAVE-NODE-MONITOR](https://github.com/JuanenRac/NEXUSWAVE-NODE-MONITOR)** - 音频、MPX 与 RDS 监测分析节点
* **[NEXUSWAVE-NODE-TRANSMITTER-CONTROL](https://github.com/JuanenRac/NEXUSWAVE-NODE-TRANSMITTER-CONTROL)** - 发射机遥测、告警与授权控制
* **[NEXUSWAVE-SERVER](https://github.com/JuanenRac/NEXUSWAVE-SERVER)** - NEXUSWAVE 的 API 服务器
* **[NEXUSWAVE-NETWORK](https://github.com/JuanenRac/NEXUSWAVE-NETWORK)** - 传输、发现与安全通信
* **[NEXUSWAVE-MONITORING](https://github.com/JuanenRac/NEXUSWAVE-MONITORING)** - 服务器的遥测与告警服务
* **[NEXUSWAVE-UI](https://github.com/JuanenRac/NEXUSWAVE-UI)** - 共享网页组件与设计规则
* **NEXUSWAVE-STUDIO** (本仓库) - NEXUSWAVE 网页控制台
* **[NEXUSWAVE-HMI-LOCAL](https://github.com/JuanenRac/NEXUSWAVE-HMI-LOCAL)** - 本地操作触摸屏
* **[NEXUSWAVE-HARDWARE](https://github.com/JuanenRac/NEXUSWAVE-HARDWARE)** - 电子、结构与模拟 MPX 链路
* **[NEXUSWAVE-TOOLS](https://github.com/JuanenRac/NEXUSWAVE-TOOLS)** - 测试、诊断与维护工具
* **[NEXUSWAVE-UPDATER](https://github.com/JuanenRac/NEXUSWAVE-UPDATER)** - 在计算机上安装和更新 NEXUSWAVE
* **[NEXUSWAVE-ANDROID](https://github.com/JuanenRac/NEXUSWAVE-ANDROID)** - Android 远程操作与监控
* **[NEXUSWAVE-IOS](https://github.com/JuanenRac/NEXUSWAVE-IOS)** - 在 iPhone 上远程操作和监控
* **[NEXUSWAVE-WATCH-ANDROID](https://github.com/JuanenRac/NEXUSWAVE-WATCH-ANDROID)** - Wear OS 手表上的状态与告警

## 👤 作者

**JuanenRac (Electro Hobby 3D)** · electrohobby3d@gmail.com

## 许可证

GPL-3.0-or-later。见 [LICENSE](LICENSE)。复用第三方代码前请检查其许可证。
