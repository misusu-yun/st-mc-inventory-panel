# st-mc-inventory-panel

SillyTavern（酒馆）第三方扩展：**暗色 Minecraft 凹凸格子风角色物品栏面板**。

当前阶段为 **纯交互原型（Mock 数据）**，暂不接入聊天上下文或变量解析，先把悬浮窗入口、面板布局和基础交互做好，方便后续直接替换为真实立绘、衣物图标与数据绑定。

## 当前已实现交互

- **可拖拽悬浮窗按钮**：支持鼠标与触屏拖动，自动限制在视口内并记住位置，轻点打开/收起面板。
- **暗色 MC 凹凸格子面板**：桌面端支持拖动标题栏移动，支持 `Esc` 关闭，窄屏/手机端自动重排并支持点击遮罩收起。
- **左侧衣物栏（6 格）**：从上到下依次为 `头饰`、`饰品`、`上衣`、`下装`、`袜子`、`鞋子`，显示当前衣物图标与名称。
- **中央正面人物展示框**：显示当前动作对应的正面立绘，并提示动作名称与简短说明。
- **右侧动作按钮**：支持切换 `待机`、`挥手`、`坐下`、`开心`、`生气`、`害羞` 6 种动作立绘。
- **底部随身物品栏（9 格）**：显示物品图片、名称与堆叠数量，空槽位保留 MC 凹陷格子质感。
- **MC 风格提示框**：悬停（桌面）或点击（触屏/桌面）衣物格、物品格，弹出经典深紫边框说明框。
- **酒馆设置抽屉**：在 `扩展 → MC 角色物品栏面板` 中提供显隐悬浮按钮、开关面板、重置按钮位置与恢复默认动作。

## 安装到 SillyTavern

1. 打开 SillyTavern → **扩展（Extensions）** → **安装扩展（Install extension）**。
2. 填入仓库地址：
   ```
   https://github.com/misusu-yun/st-mc-inventory-panel
   ```
3. 安装完成后刷新页面，右下角会出现可拖动的方块背包悬浮按钮。

## 独立预览（无需启动酒馆）

直接用浏览器打开仓库中的 `preview.html` 即可体验全部面板交互；也可以启动任意静态服务器查看（以便实时读取 `config/demo-data.json`）：

```bash
python3 -m http.server 8080
# 然后访问 http://localhost:8080/preview.html
```

## 自定义数据与素材

编辑 `config/demo-data.json` 即可替换角色名、衣物槽位、动作按钮与随身物品（图标与立绘路径相对于扩展根目录）。

```text
st-mc-inventory-panel/
├── manifest.json          # 酒馆扩展清单
├── index.js               # 面板渲染、拖拽、动作切换、提示框与设置挂载
├── style.css              # 暗色 MC 凹凸边框与响应式样式
├── settings.html          # 酒馆扩展设置抽屉
├── preview.html           # 独立预览页
├── config/
│   └── demo-data.json     # 示例角色、衣物、动作与物品数据
└── assets/
    ├── poses/             # 6 张正面动作占位立绘（SVG）
    ├── clothes/           # 6 个衣物栏占位图标（SVG）
    └── items/             # 7 个物品栏占位图标（SVG）
```

## 预留接口（供后续接入逻辑）

扩展初始化后会挂载 `window.STMcInventoryPanel`：

- `open()` / `close()` / `toggle()`
- `setAction(actionId)`
- `setFabVisible(boolean)`
- `resetFabPosition()`
- `getData()`
