# 营养健康工作流测试

## 测试文件说明

### 1. `workflow.test.ts` - 通用测试
根据 `.env` 配置自动选择测试模式（快速计算 或 AI Agent）

**运行方式：**
```bash
npx tsx tests/workflow.test.ts
```

**用途：**
- 日常开发测试
- 验证当前配置下的工作流是否正常

---

### 2. `workflow-fast.test.ts` - 快速计算模式测试
强制使用快速计算模式，测试多个用例

**运行方式：**
```bash
npx tsx tests/workflow-fast.test.ts
```

**测试用例：**
- 正常体重：女, 30岁, 165cm, 55kg
- 超重：男, 25岁, 175cm, 85kg
- 偏瘦：女, 22岁, 160cm, 42kg

**用途：**
- 测试 BMI 计算逻辑
- 验证不同体重状态的分类
- 快速回归测试（不依赖 LLM API）

---

### 3. `workflow-agent.test.ts` - AI Agent 模式测试
强制使用 AI Agent 模式，验证 agent 调用 tool 的完整流程

**运行方式：**
```bash
npx tsx tests/workflow-agent.test.ts
```

**测试内容：**
- nutrition-agent 调用 nutrition-tool
- suggest-agent 生成饮食和运动建议
- 完整报告生成

**用途：**
- 验证 AI Agent 集成
- 测试工具调用机制
- 验证报告格式完整性

---

## 快速开始

### 运行所有测试
```bash
# 1. 快速计算模式测试（不需要 API 调用，速度快）
npx tsx tests/workflow-fast.test.ts

# 2. AI Agent 模式测试（需要 OpenAI API Key）
npx tsx tests/workflow-agent.test.ts

# 3. 当前配置模式测试
npx tsx tests/workflow.test.ts
```

### 切换测试模式

编辑 `.env` 文件：
```bash
# 快速计算模式
USE_AGENT_FOR_ANALYSIS=false

# AI Agent 模式
USE_AGENT_FOR_ANALYSIS=true
```

---

## 测试结果示例

### 成功输出
```
✅ 工作流执行成功！
✅ 结果验证：
  - 用户信息: ✓
  - 健康分析: ✓
  - 饮食计划: ✓
  - 运动计划: ✓
  - 分析模式: 快速计算
```

### 失败输出
```
❌ 工作流执行失败：Error: ...
```

---

## 注意事项

1. **API Key 要求**
   - `workflow-fast.test.ts` 只在生成饮食建议时调用一次 API
   - `workflow-agent.test.ts` 需要调用两次 API（健康分析 + 饮食建议）

2. **环境变量**
   - 确保 `.env` 文件中配置了 `OPENAI_API_KEY`
   - 测试文件会临时覆盖 `USE_AGENT_FOR_ANALYSIS` 配置

3. **测试数据**
   - 所有测试用例使用固定数据，确保结果可重现
   - BMI 计算基于 WHO 标准

---

## 故障排查

### 问题：API Key 错误
**解决：** 检查 `.env` 中的 `OPENAI_API_KEY` 是否正确

### 问题：Workflow not found
**解决：** 确保 `src/mastra/index.ts` 中已注册 workflow

### 问题：测试超时
**解决：** AI Agent 模式需要调用 LLM，可能需要 30-60 秒，属正常情况
