# 科室管理系统 - 手机端APP

## 项目简介

基于React Native开发的科室管理手机应用，用于采集人员上报的数据信息，实现"管理态势一图总览"。

## 功能特性

- ✅ 账户登录/注册
- ✅ 加班管理（日历视图，0-12小时选择）
- ✅ 出差管理（出差/返回登记）
- ✅ 态势显示（出差态势、加班态势）
- ✅ 权限管理（管理员专属）
- ✅ 重要信息（预留功能）

## 技术栈

- React Native 0.72.0
- TypeScript
- React Navigation 6.x
- React Native Calendars
- SQLite（后端）

## 项目结构

```
DepartmentApp/
├── android/              # Android原生代码
├── src/
│   ├── components/       # React组件
│   │   ├── LoginScreen.tsx       # 登录页面
│   │   ├── OvertimeCalendar.tsx  # 加班管理
│   │   ├── TripCalendar.tsx      # 出差管理
│   │   ├── SituationScreen.tsx   # 态势显示
│   │   ├── AdminScreen.tsx       # 权限管理
│   │   └── InfoScreen.tsx        # 重要信息
│   ├── hooks/            # 自定义hooks
│   │   └── useAuth.ts    # 认证管理
│   ├── data/             # 模拟数据
│   │   └── mockData.ts   # Mock数据
│   ├── types/            # TypeScript类型定义
│   │   └── index.ts      # 类型声明
│   ├── App.tsx           # 主应用组件
│   ├── main.tsx          # 入口文件
│   └── index.js          # 打包入口
├── package.json          # 依赖配置
├── tsconfig.json         # TypeScript配置
└── metro.config.js       # Metro打包配置
```

## 安装与运行

### 环境要求

- Node.js >= 16.0.0
- JDK 11
- Android Studio
- Android SDK

### 安装依赖

```bash
cd DepartmentApp
npm install
```

### 运行开发服务器

```bash
npm start
```

### 构建APK

```bash
cd android
./gradlew assembleDebug
```

### 安装到设备

```bash
adb install app/build/outputs/apk/debug/app-debug.apk
```

## 测试账户

| 用户名 | 密码 | 角色 |
|--------|------|------|
| admin | admin | 管理员 |
| zhangsan | 123456 | 普通用户 |
| lisi | 123456 | 普通用户 |
| wangwu | 123456 | 普通用户 |

## 权限说明

### 普通用户
- 账户登录
- 加班管理
- 出差管理
- 重要信息
- 态势显示

### 管理员
- 上述所有功能
- 权限管理（增删用户）

## License

MIT