# Android APK 打包指南

## 方法一：本地打包（需要完整 Android 环境）

### 前置要求
1. **JDK 8+**
   ```bash
   java -version
   ```

2. **Android SDK**
   - 安装 Android Studio
   - 设置环境变量：
     ```
     ANDROID_HOME = C:\Users\你的用户名\AppData\Local\Android\Sdk
     PATH += %ANDROID_HOME%\platform-tools
     PATH += %ANDROID_HOME%\cmdline-tools\latest\bin
     ```

3. **Cordova**
   ```bash
   npm install -g cordova
   ```

### 打包步骤

```bash
# 1. 进入项目目录
cd F:\Projects\uno-game-apk

# 2. 构建 Debug 版本
cordova build android

# 3. 构建 Release 版本（需要签名）
cordova build android --release

# 4. 查找生成的 APK
# Debug: platforms\android\app\build\outputs\apk\debug\app-debug.apk
# Release: platforms\android\app\build\outputs\apk\release\app-release-unsigned.apk
```

### 签名 Release APK

```bash
# 1. 生成密钥库
keytool -genkey -v -keystore uno-release.keystore -alias uno -keyalg RSA -keysize 2048 -validity 10000

# 2. 签名 APK
jarsigner -verbose -sigalg SHA256withRSA -digestalg SHA-256 -keystore uno-release.keystore app-release-unsigned.apk uno

# 3. 使用 zipalign 优化（在 Android SDK build-tools 目录）
zipalign -v 4 app-release-unsigned.apk UNO-Game-v1.0.0.apk
```

---

## 方法二：使用 GitHub Actions 自动构建（推荐）

### 步骤

1. **创建 GitHub 仓库**
   ```bash
   cd F:\Projects\uno-game
   git remote add origin https://github.com/你的用户名/uno-game.git
   git push -u origin master
   ```

2. **推送代码**
   ```bash
   git push origin master --tags
   ```

3. **GitHub Actions 会自动构建 APK**
   - 访问 Actions 标签页
   - 等待构建完成
   - 在 Releases 中下载 APK

---

## 方法三：在线构建服务

### 使用 Cordova Build 服务

1. **Adobe PhoneGap Build** (已停止服务)
2. **Cocoon.io**
3. **Ionic Appflow**

---

## 故障排除

### 常见错误

1. **SDK not found**
   ```
   解决：设置 ANDROID_HOME 环境变量
   ```

2. **Gradle build failed**
   ```
   解决：更新 gradle 版本，检查 build.gradle
   ```

3. **Plugin version conflict**
   ```
   解决：删除 plugins 文件夹，重新 cordova prepare
   ```

### 清理构建缓存

```bash
cordova clean
rm -rf platforms/android/build
```

---

## APK 输出位置

```
platforms/android/app/build/outputs/apk/
├── debug/
│   └── app-debug.apk          # Debug 版本（可直接安装）
└── release/
    ├── app-release-unsigned.apk  # 未签名
    └── UNO-Game-v1.0.0.apk       # 签名后版本
```

---

## 测试安装

```bash
# 连接安卓设备（开启 USB 调试）
adb devices

# 安装 APK
adb install platforms/android/app/build/outputs/apk/debug/app-debug.apk

# 卸载
adb uninstall com.uno.game
```

---

## 上架要求

### 权限说明
- `READ_EXTERNAL_STORAGE`: 保存游戏战绩
- `WRITE_EXTERNAL_STORAGE`: 保存游戏设置

### 隐私政策
本项目不收集任何用户数据，所有数据存储在本地。

### 目标 API 级别
- minSdkVersion: 26 (Android 8.0)
- targetSdkVersion: 33 (Android 13)
