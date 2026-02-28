# UNO 游戏皮肤模板说明

## 目录结构
```
skin/
├── template/          # 模板文件（参考尺寸）
│   ├── card_number.png    # 数字牌模板 80×120px
│   ├── card_wild.png      # 万能牌模板 90×130px
│   ├── card_back.png      # 牌背模板 80×120px
│   ├── table.png          # 桌布模板 1920×1080px
│   └── favicon.png        # 图标 32×32px
├── classic/           # 经典皮肤
│   ├── red_0.png
│   ├── red_1.png ~ red_9.png
│   ├── yellow_0.png ~ yellow_9.png
│   ├── green_0.png ~ green_9.png
│   ├── blue_0.png ~ blue_9.png
│   ├── red_reverse.png
│   ├── red_skip.png
│   ├── red_draw2.png
│   ├── (其他颜色功能牌...)
│   ├── wild.png
│   ├── wild4.png
│   └── card_back.png
└── cyber/             # 赛博皮肤
    └── (同上，霓虹配色风格)
```

## 卡牌尺寸规范
- 数字牌：80×120px (宽×高)
- 万能牌：90×130px (宽×高)
- 牌背：80×120px (宽×高)
- 桌布：1920×1080px (宽×高)
- 图标：32×32px

## 命名规则
- 数字牌：{颜色}_{数字}.png (例：red_5.png)
- 功能牌：{颜色}_{类型}.png (例：blue_reverse.png)
- 万能牌：wild.png, wild4.png
- 牌背：card_back.png

## 颜色类型
- red: 红色
- yellow: 黄色
- green: 绿色
- blue: 蓝色

## 功能牌类型
- reverse: 反转
- skip: 跳过
- draw2: +2 罚牌

## 设计建议
1. 经典皮肤：使用标准 UNO 配色
2. 赛博皮肤：使用霓虹色、渐变、发光效果
3. 保持卡牌内容居中，四周留白
4. 确保数字/图标清晰可辨
