# UNO 游戏

跨平台特色 UNO 游戏（Web + 安卓）

## 快速开始

### 网页端运行
直接双击打开 `index.html` 即可游戏，无需搭建服务器。

或使用本地服务器：
```bash
npm install
npm start
# 访问 http://localhost:8080
```

### 安卓打包

#### 前置要求
- Node.js 14+
- Cordova 11+
- Android Studio
- JDK 8+

#### 打包步骤

1. **安装 Cordova**
```bash
npm install -g cordova
```

2. **创建 Cordova 项目**
```bash
cordova create uno-game com.uno.game UNO 游戏
cd uno-game
```

3. **替换 www 文件夹**
```bash
# 删除默认 www 文件夹
rm -rf www

# 将本项目所有文件复制到 www 文件夹
# （index.html, css/, js/, skin/ 等）
```

4. **添加安卓平台**
```bash
cordova platform add android
```

5. **替换配置文件**
```bash
# 用本项目的 cordova.config.xml 替换 config.xml
cp ../cordova.config.xml config.xml
```

6. **安装插件**
```bash
cordova plugin add cordova-plugin-device
cordova plugin add cordova-plugin-splashscreen
cordova plugin add cordova-plugin-statusbar
```

7. **打包 APK**
```bash
# Debug 版本
cordova build android

# Release 版本
cordova build android --release
```

8. **真机测试**
```bash
# 连接手机后安装
adb install platforms/android/app/build/outputs/apk/debug/app-debug.apk

# Release 版本签名后安装
```

## 游戏规则

### 基础规则
1. **匹配出牌**：出牌需与底牌颜色或数字相同
2. **功能牌**：
   - 反转 (R)：改变出牌方向
   - 跳过 (S)：跳过下家回合
   - +2：下家抽 2 张并跳过
3. **万能牌**：
   - 🌈：指定任意颜色
   - +4：下家抽 4 张并跳过
4. **报 UNO**：剩 1 张牌时点击 UNO 按钮，未报牌被发现罚 2 张

### 积分计算
获胜者得分 = 所有对手剩余牌的总点数
- 数字牌 = 数字
- 功能牌 = 20 分
- 万能牌 = 50 分

## 游戏模式

### 单人模式
玩家 vs 2 个 AI 对手
- 简易难度：随机出牌
- 中等难度：智能出牌

### 双人同屏
2 人共享设备轮流出牌

## 特色功能

### 双主题
- **经典**：标准 UNO 配色
- **赛博**：霓虹配色

### 皮肤系统
- `skin/classic/` - 经典皮肤
- `skin/cyber/` - 赛博皮肤
- 支持自定义扩展

### 战绩记录
- 胜场数
- 总得分
- 最高分
- 胜率

## 技术栈

- HTML5 + ES6 JavaScript + CSS3
- 无重量级框架依赖
- Cordova 跨平台打包

## 项目结构

```
uno-game/
├── index.html          # 主页面
├── css/
│   └── style.css       # 样式文件
├── js/
│   ├── unoRules.js     # 核心规则
│   ├── unoUI.js        # UI 渲染
│   ├── unoAI.js        # AI 逻辑
│   └── unoScore.js     # 积分结算
├── skin/
│   ├── template/       # 模板
│   ├── classic/        # 经典皮肤
│   └── cyber/          # 赛博皮肤
├── package.json        # 依赖配置
├── cordova.config.xml  # 打包配置
├── README.md           # 说明文档
└── 尺寸校验说明.md     # 尺寸说明
```

## 兼容性

- **浏览器**：Chrome/Firefox/Safari 最新版
- **安卓**：Android 8.0+
- **屏幕**：360×640 至 1440×2560

## 性能指标

- 单文件尺寸：50k-100k
- 总代码尺寸：≤200k（实际~73k）
- 卡牌渲染：≤200ms
- AI 响应：≤1s
- 内存占用：≤120MB

## 扩展开发

### 添加新皮肤
1. 在 `skin/` 下创建新文件夹
2. 按命名规范放置图片
3. 在 `index.html` 添加皮肤选项

### 添加新游戏模式
1. 在 `js/unoRules.js` 添加模式逻辑
2. 在 `index.html` 添加入口按钮
3. 在 `js/unoUI.js` 添加 UI 处理

### 添加联机功能
建议新增 `js/unoOnline.js`（≈60k）
- WebSocket 通信
- 房间管理
- 同步逻辑

## 上架合规

- ✅ 无广告
- ✅ 无隐私采集
- ✅ 无违规内容
- ✅ 仅申请存储权限（保存战绩）

## 许可证

MIT License

## 更新日志

### v1.0.0
- 基础 UNO 规则实现
- 单人/双人模式
- 双主题切换
- 战绩记录
- 安卓打包支持
