# st-mc-inventory-panel

SillyTavern（酒馆）第三方扩展：**暗色 Minecraft 凹凸格子风角色物品栏面板**，已支持 **27 格物品栏、衣物自由穿脱拖拽与实时分层换装立绘**。

当前阶段使用本地 Mock 数据演示交互，暂不接入聊天上下文或变量解析，方便后续直接替换为真实素材或酒馆变量绑定。

## 当前已实现交互

- **可拖拽悬浮窗按钮**：支持鼠标与触屏拖动，自动限制在视口内并记住位置，轻点打开/收起面板。
- **暗色 MC 凹凸格子面板**：桌面端支持拖动标题栏移动，支持 `Esc` 关闭，窄屏/手机端自动重排并支持点击遮罩收起。
- **左侧衣物栏（6 格，可拿掉可替换）**：从上到下依次为 `头饰`、`饰品`、`上衣`、`下装`、`袜子`、`鞋子`。
  - 拖动到下方物品栏空格或同槽位衣物上即可脱下/交换；
  - 点击右上角 `×` 按钮或双击衣物格也可一键脱下到首个空位；
  - 脱下上衣/下装后会显示素体打底衫与短裤，保持画面干净完整。
- **中央实时分层人物立绘**：任意穿脱或更换任一衣物，或者切换动作，中央正面立绘都会**即时同步更新**（6 种动作 × 3 套每槽位选项 + 空槽位）。
- **右侧动作按钮**：支持切换 `待机`、`挥手`、`坐下`、`开心`、`生气`、`害羞` 6 种动作。
- **底部 27 格随身物品栏（9×3）**：内置 12 件可换装衣物 + 7 件日常物品 + 8 个空槽位。
  - 衣物格左上角带槽位角标（如 `头饰` / `上衣` / `下装` / `袜子` / `鞋子` / `饰品`）；
  - 拖动衣物时左侧对应槽位会亮起绿框提示可放置位置；
  - 物品栏内任意格子之间也可以自由拖动交换位置；
  - 双击衣物可快速穿戴。
- **MC 风格紫框提示框 + 操作轻提示**：悬停或点击格子弹出说明框，顶部 `↺` 按钮可一键恢复默认穿搭与物品栏。

## 安装到 SillyTavern

1. 打开 SillyTavern → **扩展（Extensions）** → **安装扩展（Install extension）**。
2. 填入仓库地址：
   ```
   https://github.com/misusu-yun/st-mc-inventory-panel
   ```
3. 安装完成后刷新页面，右下角会出现可拖动的方块背包悬浮按钮。

## 独立预览（无需启动酒馆）

使用静态服务器打开 `preview.html` 即可体验全部实时换装与拖拽交互（由于 `index.js` 引入了 `character-renderer.js` ES 模块，建议通过本地 HTTP 服务打开）：

```bash
python3 -m http.server 8080
# 然后访问 http://localhost:8080/preview.html
```

## 目录结构

```text
st-mc-inventory-panel/
├── manifest.json          # 酒馆扩展清单
├── index.js               # 面板渲染、27 格拖拽换装、动作切换与状态保存
├── character-renderer.js  # 实时分层 SVG 人物立绘渲染器
├── style.css              # 暗色 MC 凹凸边框、拖拽反馈与响应式样式
├── settings.html          # 酒馆扩展设置抽屉
├── preview.html           # 独立预览页
├── config/
│   └── demo-data.json     # 默认穿戴、27 格物品栏与动作配置
└── assets/
    ├── poses/             # 动作参考静态 SVG（备用）
    ├── clothes/           # 18 个衣物图标（6 初始 + 12 备选）
    └── items/             # 7 个日常物品图标
```

## 预留接口（供后续接入逻辑）

扩展初始化后会挂载 `window.STMcInventoryPanel`：

- `open()` / `close()` / `toggle()`
- `setAction(actionId)`
- `equipFromInventory(invIndex, targetSlot)`
- `unequipToInventory(slotKey, targetInvIndex)`
- `resetOutfit()`
- `setFabVisible(boolean)`
- `resetFabPosition()`
- `getState()` / `getData()`
