# 营养健康分析系统 (Nutrition Mastra App)

基于 Mastra 框架的智能营养健康分析系统，提供个性化的健康评估、饮食建议和运动方案。支持部署到 Cloudflare Workers，提供高性能的 API 服务。

## Workflow

![](./readImgs/workflow.png)

## 功能特性

- **健康状态分析**：基于性别、年龄、身高、体重进行科学的健康评估
- **双模式分析**：支持 AI Agent 智能分析和快速 BMI 计算两种模式
- **个性化建议**：提供定制化的一日三餐饮食计划和运动方案
- **完整工作流**：使用 Mastra Workflows 实现端到端的分析流程
- **无服务器部署**：原生支持 Cloudflare Workers 部署
- **RESTful API**：提供标准化的 HTTP 接口

## 技术栈

- **框架**: [Mastra](https://mastra.ai) - AI 应用开发框架
- **运行时**: Cloudflare Workers + Node.js
- **AI 模型**: OpenAI GPT-4o-mini
- **语言**: TypeScript
- **包管理**: pnpm

## 快速开始

### 前提条件

- Node.js >= 20.9.0
- pnpm
- OpenAI API Key
- Cloudflare 账号（用于部署）

### 安装依赖

```bash
pnpm install
```

### 本地开发

1. 创建环境变量文件 `.dev.vars`：

```bash
OPENAI_API_KEY=your_openai_api_key_here
USE_AGENT_FOR_ANALYSIS=false
```

2. 启动本地开发服务器：

```bash
# 启动 Mastra 开发服务器
pnpm run dev

# 或启动 Cloudflare Worker 本地服务器
pnpm run dev:worker
```

3. 测试 API：

```bash
# 健康检查
curl http://localhost:8787/health

# 营养分析
curl -X POST http://localhost:8787/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "gender": "男",
    "age": 25,
    "height": 175,
    "weight": 70
  }'
```

## 部署到 Cloudflare Workers

### 快速部署（5 分钟）

详细步骤请参考 [QUICK-DEPLOY.md](./QUICK-DEPLOY.md)

```bash
# 1. 登录 Cloudflare
npx wrangler login

# 2. 设置环境变量
npx wrangler secret put OPENAI_API_KEY

# 3. 部署
pnpm run deploy:worker
```

### 自定义域名

编辑 `wrangler.toml` 文件：

```toml
routes = [
  { pattern = "your-domain.com/*", zone_name = "your-domain.com" }
]
```

## API 文档

### 健康检查

```
GET /health
```

**响应示例**：

```json
{
	"success": true,
	"message": "Nutrition Mastra API is running",
	"version": "1.0.0",
	"endpoints": {
		"analyze": "POST /api/analyze",
		"health": "GET /health"
	}
}
```

### 营养分析

```
POST /api/analyze
```

**请求体**：

```json
{
	"gender": "男", // "男" 或 "女"
	"age": 25, // 1-120
	"height": 175, // 50-250 (厘米)
	"weight": 70 // 10-300 (公斤)
}
```

**响应示例**：

```json
{
  "success": true,
  "data": {
    "userInfo": {
      "gender": "男",
      "age": 25,
      "height": 175,
      "weight": 70
    },
    "healthAnalysis": {
      "status": "0",           // "0": 良好, "1": 不健康
      "isFat": "0",            // "0": 正常, "1": 偏瘦, "2": 超重, "3": 肥胖
      "target": [56.7, 76.6],  // 健康体重范围
      "suggestions": "健康建议内容",
      "basis": "评估依据"
    },
    "dietPlan": {
      "breakfast": { ... },
      "lunch": { ... },
      "dinner": { ... }
    },
    "exercisePlan": { ... },
    "summary": "综合建议",
    "generatedAt": "2025-01-11T...",
    "analysisMode": "快速计算"
  }
}
```

## 项目结构

```
nutrition-mastra-app/
├── src/
│   ├── mastra/
│   │   ├── agents/               # AI Agents
│   │   │   ├── nutrition-agent.ts    # 健康分析 Agent
│   │   │   └── suggest-agent.ts      # 建议生成 Agent
│   │   ├── tools/                # 工具函数
│   │   │   └── nutrition-tool.ts     # 营养计算工具
│   │   ├── workflows/            # 工作流
│   │   │   └── nutrition-workflow.ts # 完整分析流程
│   │   └── index.ts              # Mastra 实例
│   └── worker.ts                 # Cloudflare Worker 入口
├── wrangler.toml                 # Cloudflare 配置
├── package.json
├── tsconfig.json
├── QUICK-DEPLOY.md              # 快速部署指南
└── README.md
```

## 配置选项

### 分析模式切换

在 `wrangler.toml` 中配置：

```toml
[vars]
USE_AGENT_FOR_ANALYSIS = "false"  # false: 快速计算, true: AI 分析
```

**两种模式对比**：

| 特性     | 快速计算     | AI 分析     |
| -------- | ------------ | ----------- |
| 速度     | 快 (< 100ms) | 慢 (1-3s)   |
| 成本     | 极低         | 较高        |
| 准确性   | 基于标准公式 | AI 智能判断 |
| 建议质量 | 标准化       | 个性化      |

推荐生产环境使用**快速计算模式**以降低成本和延迟。

## 工作流程

```
用户输入
   ↓
健康分析步骤
   ├─→ AI Agent 分析 (USE_AGENT_FOR_ANALYSIS=true)
   └─→ 快速计算 (USE_AGENT_FOR_ANALYSIS=false)
   ↓
生成建议步骤 (Suggest Agent)
   ↓
生成报告步骤
   ↓
返回完整健康报告
```

## 开发脚本

```bash
# 本地开发
pnpm run dev              # Mastra 开发服务器
pnpm run dev:worker       # Cloudflare Worker 本地服务器

# 构建
pnpm run build            # 构建 Mastra 应用

# 部署
pnpm run deploy:worker    # 部署到 Cloudflare Workers

# 测试
pnpm test                 # 运行测试（待实现）
```

## 环境变量

### 本地开发 (`.dev.vars`)

```bash
OPENAI_API_KEY=sk-...
USE_AGENT_FOR_ANALYSIS=false
```

### 生产环境

通过 Wrangler CLI 设置：

```bash
npx wrangler secret put OPENAI_API_KEY
```

在 `wrangler.toml` 中配置非敏感变量：

```toml
[vars]
USE_AGENT_FOR_ANALYSIS = "false"
```

## 成本估算

### Cloudflare Workers

- **免费计划**: 100,000 请求/天
- **付费计划**: $5/月 + $0.50/百万请求

### OpenAI API

- **快速计算模式**: 仅建议生成使用 AI，约 1,000 tokens/请求
- **AI 分析模式**: 完整 AI 分析，约 2,000-3,000 tokens/请求

**推荐配置**: 使用快速计算模式 + Cloudflare 免费计划，每月成本 < $5

## 监控与日志

### 实时日志

```bash
npx wrangler tail
```

### Cloudflare Dashboard

访问 [Cloudflare Workers Dashboard](https://dash.cloudflare.com/) 查看：

- 请求统计
- 错误率
- 响应时间
- 流量分布

## 故障排除

### 本地开发时找不到 API Key

确保 `.dev.vars` 文件存在且包含正确的 API Key。

### 部署失败

常见原因：

1. 未设置生产环境 API Key：`npx wrangler secret put OPENAI_API_KEY`
2. 未登录 Cloudflare：`npx wrangler login`
3. `wrangler.toml` 配置错误

### API 返回错误

检查：

1. 输入参数是否符合要求
2. API Key 是否有效
3. 查看实时日志：`npx wrangler tail`

## 相关文档

- [QUICK-DEPLOY.md](./QUICK-DEPLOY.md) - 快速部署指南
- [Mastra 官方文档](https://mastra.ai/docs)
- [Cloudflare Workers 文档](https://developers.cloudflare.com/workers/)

## 许可证

ISC

## 贡献

欢迎提交 Issue 和 Pull Request！

## 联系方式

如有问题或建议，请通过以下方式联系：

- 项目地址: [GitHub Repository URL]
- API 演示: https://api2.yideng.shop/health
