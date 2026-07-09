# 哄哄模拟器 - 项目文档

## 项目概览
AI 情侣互动游戏：AI 扮演生气的对象，用户通过选择题在 10 轮内把对方哄好。包含用户注册登录系统和恋爱攻略博客。

## 技术栈
- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript 5
- **UI**: React 19 + shadcn/ui + Tailwind CSS 4
- **AI**: coze-coding-dev-sdk (LLM 流式对话 + TTS 语音合成)
- **数据库**: Supabase (PostgreSQL) + Drizzle ORM
- **认证**: JWT (jsonwebtoken) + bcrypt 密码哈希
- **状态管理**: React Context API

## 核心目录结构
```
src/
├── app/
│   ├── api/
│   │   ├── chat/route.ts        # LLM 对话生成（SSE 流式）
│   │   ├── tts/route.ts         # TTS 语音合成
│   │   ├── auth/
│   │   │   ├── register/route.ts  # 用户注册
│   │   │   ├── login/route.ts     # 用户登录
│   │   │   ├── logout/route.ts    # 用户登出
│   │   │   └── me/route.ts        # 获取当前用户信息
│   │   └── blog/generate/route.ts # AI 生成博客文章
│   ├── blog/
│   │   ├── page.tsx             # 博客列表页
│   │   └── [slug]/page.tsx      # 博客详情页
│   ├── login/page.tsx           # 登录页面
│   ├── register/page.tsx        # 注册页面
│   ├── layout.tsx               # 全局布局
│   ├── page.tsx                 # 主页面（GameProvider + GameRouter）
│   └── globals.css              # 全局样式 + 动画
├── components/
│   ├── StartScreen.tsx          # 开始界面（选性别/场景/语音）
│   ├── GameScreen.tsx           # 游戏主界面（对话+选项+语音）
│   ├── GameOverScreen.tsx       # 结束界面（撒花/心碎+分享）
│   ├── AffectionBar.tsx         # 好感度进度条
│   ├── LoadingAnimation.tsx     # 加载动画
│   ├── UserBar.tsx              # 用户状态栏（登录/登出）
│   ├── GenerateArticleButton.tsx # AI 生成文章按钮
│   └── ui/                      # shadcn/ui 组件
├── context/
│   └── GameContext.tsx           # 游戏状态管理
├── lib/
│   └── auth.ts                  # JWT 认证工具函数
├── storage/database/
│   ├── supabase-client.ts       # Supabase 客户端
│   └── shared/schema.ts         # Drizzle 表定义
└── types/
    └── game.ts                  # 类型定义+常量+场景数据
```

## 关键实现要点

### 1. LLM 对话生成（流式 SSE）
- 使用 `LLMClient.stream()` 流式生成对话
- 前端用 `ReadableStream` 逐字渲染（打字机效果）
- 选项在对话文本结束后作为 JSON 块推送
- 后端做格式校验：缺选项补默认、分值 clamp、随机打乱顺序

### 2. TTS 语音并行
- 对话文本全量到达后，TTS 请求与前端展示同时进行
- 语音生成完毕自动出现播放按钮
- 文本清理：去掉括号内的动作描述
- TTS 失败不影响游戏继续

### 3. 游戏状态管理
- `GameContext` 管理：阶段（start/playing/gameOver）、好感度、消息、选项
- `isGeneratingRef` 防止重复生成
- `lastGeneratedStepRef` 避免重复生成同一轮
- 好感度变化用 `previousAffection` 追踪，显示加减分动画

### 4. 场景专属开场引导
- 每个场景有 `openingDirection` 字段，指导 LLM 的第一句话情绪和节奏
- 不是让 LLM 自由发挥，而是给出具体指引

### 5. 用户认证系统
- 密码使用 bcrypt 哈希存储（salt rounds = 10）
- JWT token 通过 httpOnly cookie 管理，有效期 7 天
- `/api/auth/me` 用于前端检查登录状态
- 页面右上角 UserBar 组件显示登录状态

### 6. 博客系统
- 数据存储在 Supabase `blog_posts` 表
- 支持 AI 自动生成文章（调用 LLM 生成标题/摘要/正文）
- 列表页和详情页均从数据库读取

## 数据库表结构
- `health_check`: 系统健康检查
- `blog_posts`: 博客文章（id, title, summary, content, created_at）
- `users`: 用户表（id, username, password, created_at）

## 常用命令
```bash
pnpm install        # 安装依赖
pnpm run dev        # 开发（端口 5000）
pnpm run build      # 构建
pnpm ts-check       # 类型检查
pnpm lint --quiet   # Lint 检查
```

## 注意事项
- 严禁使用 npm 或 yarn
- 端口固定 5000
- 代码中禁止 `Math.random()` 在渲染期间调用（用 useMemo + 确定性算法替代）
- LLM 输出必须做格式校验，不能信任 LLM 的 JSON 格式
- 密码必须哈希存储，禁止明文
