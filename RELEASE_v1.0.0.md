# Release v1.0.0 - Initial Release

## 🎮 游戏特性 / Features

### 核心玩法 / Core Gameplay
- ✅ 完整 UNO 规则（108 张牌，4 色）/ Complete UNO rules (108 cards, 4 colors)
- ✅ 单人模式（vs 2 个 AI 对手）/ Single player (vs 2 AI opponents)
- ✅ 双人同屏模式 / Two player local multiplayer
- ✅ 简易/中等 AI 难度 / Easy & Medium AI difficulty

### 主题皮肤 / Themes & Skins
- ✅ 经典主题 / Classic theme
- ✅ 赛博朋克主题 / Cyberpunk theme
- ✅ 可扩展皮肤系统 / Extensible skin system

### 数据统计 / Statistics
- ✅ 胜负记录 / Win/Loss records
- ✅ 积分追踪 / Score tracking
- ✅ 最高分排行榜 / High score leaderboard

### 跨平台 / Cross-Platform
- ✅ 网页端直接运行 / Run directly in browser
- ✅ Cordova 安卓打包支持 / Cordova Android support
- ✅ 响应式设计 / Responsive design

## 📊 代码统计 / Code Stats

| 指标 / Metric | 数值 / Value |
|---------------|--------------|
| 总大小 / Total Size | ~71KB |
| 源文件 / Source Files | 6 |
| 代码行数 / Lines of Code | ~2900 |
| 支持语言 / Languages | HTML5, CSS3, ES6 JS |

## 📁 文件结构 / File Structure

```
uno-game/
├── index.html          # 主页面 / Main HTML
├── css/style.css       # 样式 / Styles
├── js/
│   ├── unoRules.js     # 游戏规则 / Game rules
│   ├── unoUI.js        # UI 渲染 / UI rendering
│   ├── unoAI.js        # AI 逻辑 / AI logic
│   └── unoScore.js     # 积分系统 / Score system
└── skin/               # 皮肤资源 / Skin assets
```

## 🚀 使用方式 / Usage

### 网页端 / Web
```bash
# 直接打开 index.html 或启动本地服务器
# Open index.html directly or start local server
npm install
npm start
```

### 安卓 APK / Android
```bash
# 使用 Cordova 打包 / Build with Cordova
cordova create uno-game com.uno.game UNO
cd uno-game
# 复制 www 文件 / Copy www files
cordova platform add android
cordova build android --release

# 或使用 GitHub Actions 自动构建
# Or use GitHub Actions for auto build
```

## 📝 更新日志 / Changelog

### Added
- 基础 UNO 游戏规则实现
- AI 对手（简易/中等难度）
- 经典和赛博主题
- 战绩统计系统
- GitHub Actions 自动构建

### Known Issues
- 暂无已知问题 / No known issues

## 📄 许可证 / License

MIT License

---

**下载地址 / Downloads:**
- Web: 直接打开 index.html
- Android: 从 Assets 下载 APK

**反馈 / Feedback:**
- GitHub Issues: https://github.com/你的用户名/uno-game/issues
