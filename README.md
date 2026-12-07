# Pixel Fishing · 像素垂钓 (Antigravity Plugin)

内置在 **Antigravity (AGY)** 中的治愈系 2D 像素钓鱼小游戏插件，**100% 离线运行**、零外部网络请求。在写代码、等回复的间隙，随时在对话框下方养一池像素小鱼。

<p align="center">
  <img src="assets/preview-pond.png" alt="Tiny Swords 像素池塘垂钓画面" width="48%" />
  <img src="assets/preview-dex.png" alt="82 种水生生物像素图鉴" width="48%" />
</p>

## 主要特性

- **极简底栏开关 & 页内浮窗**
  - 在 Antigravity 输入框下方挂载一枚透明背景的**蓝色像素小鱼**图标（自动挂机后台有新收获时显示轻量数字角标）。
  - 点击展开**锁定 `3:2` 比例**的无边框页内浮窗，支持顶部拖动、四边与四角共 8 方向等比缩放并记忆窗口位置与尺寸；点击窗口外任意区域自动收起最小化。
- **Tiny Swords 像素池塘场景**
  - 使用 Pixel Frog 官方 `Tiny Swords (Free Pack)` 像素地形与动态精灵搭建：平地松林、蓝顶小屋、吃草小羊、紧贴池塘左岸的带坡道高台、树桩上的蓝衣小渔夫、水波浪花、水石、小黄鸭与水下鱼影。
- **双模式垂钓**
  - **自动挂机模式**：90–180 秒随机一竿，由 Sidecar 后端持续运行；收起窗口后继续挂机，彻底退出 Antigravity 自动停止（无离线结算）。
  - **手动垂钓模式**：点击画面或按 `Space` 抛竿，3–8 秒快速咬钩 + 时机判定条小游戏（支持连击与 `PERFECT` 判定），显著提高稀有度、闪光变体与银/金冠大体型概率。
- **挂机收获小鱼篓**
  - 自动挂机钓到鱼后，图鉴按钮右侧会出现带计数角标的黄色小鱼篓按钮；点击一次即可查看本次挂机收获列表并自动清空，下次挂机重新记录，不混入旧消息。
- **82 种像素水生图鉴（鱼类 + 水生萌物）**
  - 收录 **82 种**手绘 `16×10` 像素生物（普通 21 / 优良 21 / 稀有 18 / 史诗 15 / 传说 7），包含经典淡水/海洋鱼类，以及青蛙、草龟、海星、寄居蟹、珍珠贝、池塘小黄鸭、六角恐龙、波士顿龙虾、海兔子、绿海龟、桃花水母、小水獭、斑海豹、蓝环章鱼、鸭嘴兽、蓬莱玄武、机械发条鱼等。
  - 每种均配备**专属闪光异色配色**、**银冠 / 金冠**超大体型徽章（体型区间前 17% / 前 6%），以及首次解锁的右上角红色 **`NEW`** 提醒角标（点击查看详情后自动消失）。
  - 图鉴整页随 `3:2` 窗口严格等比缩放（固定每行 4 列不重排），支持按稀有度 / 闪光筛选，点击空白处或 `Esc` 收起详情抽屉。
- **内置 8-bit 音效 & 侧边栏面板**
  - Web Audio 实时合成 8-bit 音效（默认静音，可在图鉴右上角一键切换），同时提供 Antigravity 官方 Aux Pane 侧边栏兜底面板。

## 安装方式

将本仓库克隆到 Antigravity 的全局插件目录 `pixel-fishing` 中，然后重启（或刷新）Antigravity 即可自动加载：

### Windows (PowerShell)

```powershell
git clone https://github.com/Sammo1703/pixel-fishing.git "$env:USERPROFILE\.gemini\config\plugins\pixel-fishing"
```

### macOS / Linux

```bash
git clone https://github.com/Sammo1703/pixel-fishing.git ~/.gemini/config/plugins/pixel-fishing
```

> 存档文件自动保存在本机用户数据目录（`state.json`），更新插件不会丢失已解锁的图鉴与纪录。

## 致谢与许可

- 代码部分采用 **MIT License** 开源。
- 场景像素美术素材来自 [Pixel Frog - Tiny Swords (Free Pack)](https://pixelfrog-assets.itch.io/tiny-swords)（CC0）。
