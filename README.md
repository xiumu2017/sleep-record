# Sleep Record

> 让睡觉真正成为第一优先级。

个人睡眠追踪系统，记录每天的睡眠数据，通过评分算法和可视化图表帮助你持续改善睡眠质量。

**在线体验**: [sleep-record-tau.vercel.app](https://sleep-record-tau.vercel.app)

## 功能

- **睡眠记录** - 入睡/起床时间、质量评分、精力水平、情绪、梦境、睡前活动
- **睡眠评分** - 0-100 分五维加权算法（时长 35 + 质量 25 + 规律性 15 + 精力 15 + 习惯 10）
- **数据可视化** - 时长趋势、分数走势、质量变化、活动关联分析
- **仪表盘** - 当日摘要、本周概览、连续记录天数
- **历史管理** - 浏览、编辑、删除历史记录
- **个人设置** - 睡眠目标、个人资料、CSV 数据导出
- **多端同步** - 云端存储，手机/电脑随时访问

## 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | React 19 + TypeScript |
| 构建 | Vite 6 |
| 样式 | Tailwind CSS v4 (暗色主题) |
| 后端 | Supabase (Auth + PostgreSQL + RLS) |
| 状态 | TanStack React Query v5 |
| 表单 | React Hook Form + Zod |
| 图表 | Recharts |
| 路由 | React Router v7 |
| 部署 | Vercel |

## 项目结构

```
src/
├── components/
│   ├── layout/       # AppLayout, BottomNav, ProtectedRoute
│   ├── sleep/        # SleepForm
│   └── ui/           # Button, Card, Input, Rating, ChipGroup...
├── contexts/         # AuthContext
├── hooks/            # useSleepRecords, useProfile, useStats
├── lib/              # supabase, scoring, dates, validators, utils
├── pages/            # Dashboard, Record, Stats, History, Settings, Login
├── services/         # sleep.service, profile.service, stats.service
└── types/            # TypeScript 类型定义
```

## 睡眠评分算法

总分 100 分，由五个维度加权计算：

| 维度 | 满分 | 说明 |
|------|------|------|
| 睡眠时长 | 35 | 与目标时长的偏差，每偏离 15 分钟扣 3 分 |
| 睡眠质量 | 25 | 基于主观质量评分 (1-5) 映射 |
| 作息规律 | 15 | 近期入睡时间的标准差，偏差 ≤30min 满分 |
| 精力水平 | 15 | 基于次日精力评分 (1-5) 映射 |
| 睡眠习惯 | 10 | 睡前活动加减分（冥想/阅读 +2，手机/咖啡因 -2） |

评级：优秀 (90+) / 良好 (75+) / 一般 (60+) / 较差 (40+) / 需要关注 (<40)

## 本地开发

```bash
# 安装依赖
npm install

# 配置环境变量
cp .env.example .env.local
# 编辑 .env.local 填入你的 Supabase 凭据

# 启动开发服务器
npm run dev
```

### 环境变量

```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 数据库初始化

在 Supabase SQL Editor 中执行 `supabase/migrations/001_full_schema.sql`，将创建：

- `profiles` - 用户资料表
- `sleep_records` - 睡眠记录表
- `naps` - 午睡记录表
- `pre_sleep_activities` - 睡前活动表
- RLS 策略 - 确保用户只能访问自己的数据
- 触发器 - 注册时自动创建资料、自动更新时间戳

## 构建

```bash
npm run build
npm run preview   # 本地预览生产构建
```

## License

MIT
