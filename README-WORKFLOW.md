# 营养健康工作流 (Nutrition Workflow)

## 概述

这是一个基于 Mastra 框架的完整营养健康分析工作流，支持双模式运行。

## 功能特性

### 🔄 双模式支持

工作流支持两种健康分析模式，通过环境变量 `USE_AGENT_FOR_ANALYSIS` 控制：

#### 模式 1: 快速计算模式 (默认)
- **特点**: 速度快，结果精确
- **实现**: 直接使用 BMI 计算公式
- **适用场景**: 需要快速响应的场景
- **配置**: `USE_AGENT_FOR_ANALYSIS=false`

#### 模式 2: AI Agent 分析模式
- **特点**: 更灵活，可提供更个性化的分析
- **实现**: 使用 nutrition-agent (GPT-4o-mini)
- **适用场景**: 需要更详细、个性化分析的场景
- **配置**: `USE_AGENT_FOR_ANALYSIS=true`

### 📊 工作流步骤

```
1. 健康分析 (Health Analysis)
   ├─ 模式A: nutrition-agent AI 分析
   └─ 模式B: 直接计算 BMI

2. 生成建议 (Generate Suggestions)
   └─ suggest-agent 生成饮食和运动方案

3. 生成报告 (Generate Report)
   └─ 汇总所有信息，输出完整报告
```

## 使用方法

### 1. 配置环境变量

编辑 `.env` 文件：

```bash
# OpenAI API Key（必需）
OPENAI_API_KEY=your_api_key_here

# 健康分析模式（可选，默认 false）
USE_AGENT_FOR_ANALYSIS=false  # 快速计算模式
# USE_AGENT_FOR_ANALYSIS=true  # AI Agent 分析模式
```

### 2. 运行测试

```bash
# 方式 1: 快速计算模式测试（推荐，速度快）
npx tsx tests/workflow-fast.test.ts

# 方式 2: AI Agent 模式测试
npx tsx tests/workflow-agent.test.ts

# 方式 3: 使用当前 .env 配置的模式
npx tsx tests/workflow.test.ts
```

### 3. 切换模式

修改 `.env` 中的 `USE_AGENT_FOR_ANALYSIS` 值，或直接运行对应的测试文件。

更多测试说明请查看 [`tests/README.md`](tests/README.md)

## 输入/输出

### 输入数据

```typescript
{
  gender: '男' | '女',
  age: number,        // 1-120 岁
  height: number,     // 50-250 cm
  weight: number      // 10-300 kg
}
```

### 输出数据

```typescript
{
  userInfo: {
    gender: string,
    age: number,
    height: number,
    weight: number
  },
  healthAnalysis: {
    status: '0' | '1',           // 0-良好, 1-不健康
    isFat: '0' | '1' | '2' | '3', // 0-正常, 1-偏瘦, 2-超重, 3-肥胖
    target: [number, number],     // 健康体重范围
    suggestions: string,          // 健康建议
    basis: string                 // 评估依据
  },
  dietPlan: {
    breakfast: {
      foods: string[],
      calories: number,
      notes: string
    },
    lunch: { ... },
    dinner: { ... }
  },
  exercisePlan: {
    type: string,
    activities: string[],
    duration: string,
    intensity: string,
    notes: string
  },
  summary: string,
  generatedAt: string,
  analysisMode: string  // '快速计算' | 'AI Agent 分析'
}
```

## 项目结构

```
src/mastra/
├── agents/
│   ├── nutrition-agent.ts    # 营养健康顾问 Agent
│   └── suggest-agent.ts      # 饮食运动建议 Agent
├── tools/
│   └── nutrition-tool.ts     # 健康分析工具（保留，可独立使用）
├── workflows/
│   └── nutrition-workflow.ts # 完整工作流（支持双模式）
└── index.ts                  # Mastra 实例配置
```

## 技术栈

- **Framework**: Mastra 0.24.0
- **LLM**: OpenAI GPT-4o-mini
- **Runtime**: Node.js + TypeScript
- **Package Manager**: pnpm

## 性能对比

| 模式 | 速度 | API 调用 | 成本 | 灵活性 |
|------|------|----------|------|--------|
| 快速计算 | ⚡️ 快 | 1 次 (suggest-agent) | 💰 低 | 📊 标准 |
| AI Agent | 🐢 较慢 | 2 次 (nutrition + suggest) | 💰💰 较高 | 🎨 高 |

## 注意事项

1. 两种模式的健康分析结果可能略有差异
2. AI Agent 模式依赖 LLM，响应时间较长
3. 快速计算模式基于 WHO BMI 标准，结果更稳定
4. 建议根据实际需求选择合适的模式

## 示例输出

查看 `test-workflow.ts` 运行结果，可以看到完整的健康报告示例。
