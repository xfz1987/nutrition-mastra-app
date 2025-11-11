# 🚀 生产环境部署指南

## 部署前准备清单

- ✅ 已登录 Cloudflare: `npx wrangler login`
- ✅ 本地测试通过: `pnpm run dev:worker`
- ✅ 配置文件已准备: `wrangler.toml`
- ⚠️  需要设置生产环境 API Key

---

## 快速部署（3 步）

### 步骤 1: 设置生产环境 API Key

```bash
npx wrangler secret put OPENAI_API_KEY
```

**注意**:
- 这会打开一个输入提示
- 粘贴你的 OpenAI API Key
- 按回车确认
- API Key 会被加密存储在 Cloudflare

### 步骤 2: 验证 Secret 配置

```bash
./scripts/verify-secrets.sh
```

如果看到 "✅ OPENAI_API_KEY 已设置"，说明配置成功。

### 步骤 3: 部署到生产环境

```bash
pnpm run deploy:worker
```

等待部署完成，你会看到：

```
✨ Successfully deployed!
🌏 URL: https://nutrition-mastra-worker.<your-subdomain>.workers.dev
```

---

## 部署后验证

### 1. 健康检查

```bash
# 将 <YOUR_WORKER_URL> 替换为实际的 Worker URL
export WORKER_URL="https://nutrition-mastra-worker.<your-subdomain>.workers.dev"

# 测试健康检查接口
curl $WORKER_URL/health
```

**预期响应**:
```json
{
  "success": true,
  "message": "Nutrition Mastra API is running",
  "version": "1.0.0"
}
```

### 2. 测试分析接口

```bash
curl -X POST $WORKER_URL/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "gender": "男",
    "age": 25,
    "height": 175,
    "weight": 85
  }'
```

**预期响应**: 包含完整的健康分析、饮食计划和运动建议。

---

## 配置说明

### 当前配置 (wrangler.toml)

```toml
name = "nutrition-mastra-worker"           # Worker 名称
main = "src/worker.ts"                     # 入口文件
compatibility_date = "2024-09-23"          # 兼容性日期（支持 Node.js 模块）
compatibility_flags = [ "nodejs_compat" ]  # 启用 Node.js 兼容

[vars]
USE_AGENT_FOR_ANALYSIS = "false"           # 快速计算模式（推荐）
```

### 环境变量说明

| 变量名 | 配置方式 | 说明 |
|--------|---------|------|
| `OPENAI_API_KEY` | `wrangler secret put` | OpenAI API 密钥（加密存储） |
| `USE_AGENT_FOR_ANALYSIS` | `wrangler.toml [vars]` | 分析模式开关 |

---

## 性能模式选择

### 🚀 快速计算模式（默认，推荐）

```toml
[vars]
USE_AGENT_FOR_ANALYSIS = "false"
```

**优点**:
- ✅ 响应快（2-5 秒）
- ✅ 成本低（1 次 API 调用）
- ✅ 适合免费计划
- ✅ 稳定性高

**适用场景**: 生产环境，高并发访问

### 🤖 AI Agent 模式（可选）

```toml
[vars]
USE_AGENT_FOR_ANALYSIS = "true"
```

**优点**:
- ✅ AI 驱动的健康分析
- ✅ 更智能的建议

**缺点**:
- ⚠️  响应慢（10-30 秒）
- ⚠️  成本高（2 次 API 调用）
- ⚠️  可能超过免费计划限制

**适用场景**: 个人使用，低频调用

---

## 更新部署

修改代码后重新部署：

```bash
# 1. 本地测试
pnpm run dev:worker

# 2. 部署更新
pnpm run deploy:worker
```

**注意**:
- Secrets 不需要重新设置（除非更换 API Key）
- `wrangler.toml` 中的 `[vars]` 会随代码一起更新

---

## 监控和日志

### 查看实时日志

```bash
npx wrangler tail
```

### Cloudflare Dashboard

访问: https://dash.cloudflare.com

在 Dashboard 中可以查看：
- 📊 请求统计
- 🚨 错误率
- ⚡ 响应时间
- 💰 成本估算

---

## 常见问题

### Q1: 部署失败怎么办？

**A**: 检查以下几点：
1. 确认已登录: `npx wrangler whoami`
2. 确认 Secret 已设置: `npx wrangler secret list`
3. 查看错误日志: `npx wrangler tail`

### Q2: 如何更换 API Key？

**A**: 重新运行设置命令：
```bash
npx wrangler secret put OPENAI_API_KEY
```

### Q3: 如何回滚到之前的版本？

**A**: 在 Cloudflare Dashboard 中：
1. 进入 Workers & Pages
2. 选择你的 Worker
3. 点击 "Deployments"
4. 选择之前的版本点击 "Rollback"

### Q4: Worker 响应超时怎么办？

**A**:
1. 确认使用快速计算模式: `USE_AGENT_FOR_ANALYSIS = "false"`
2. 检查 OpenAI API 是否正常
3. 升级到 Cloudflare Workers Paid Plan（无 CPU 时间限制）

### Q5: 如何限制访问频率？

**A**: 在 Cloudflare Dashboard 中配置 Rate Limiting：
1. 进入 Security → WAF
2. 添加 Rate Limiting 规则
3. 建议: 100 请求/分钟/IP

---

## 成本估算

### Cloudflare Workers 免费计划

- ✅ 100,000 请求/天
- ✅ 10ms CPU 时间/请求
- ✅ 足够个人和小型项目使用

### OpenAI API 成本

**快速计算模式** (推荐):
- 每次请求: ~$0.0001 - $0.0005
- 1000 次请求: ~$0.10 - $0.50

**AI Agent 模式**:
- 每次请求: ~$0.0002 - $0.001
- 1000 次请求: ~$0.20 - $1.00

---

## 安全建议

### ✅ 已实施的安全措施

- ✅ API Key 通过 Secrets 加密存储
- ✅ `.dev.vars` 已添加到 `.gitignore`
- ✅ 输入验证（年龄、身高、体重范围）
- ✅ CORS 配置

### 🔒 建议的额外措施

1. **限流保护**: 配置 Cloudflare Rate Limiting
2. **访问控制**: 如有需要，添加 API Token 验证
3. **监控告警**: 设置异常请求告警
4. **成本控制**: 设置 OpenAI API 使用上限

---

## 下一步

部署成功后，你可以：

1. 📱 **集成前端**: 调用 Worker API
2. 🔗 **绑定域名**: 配置自定义域名
3. 📊 **监控数据**: 查看使用统计
4. 🚀 **优化性能**: 根据实际使用调整配置

---

需要帮助？参考完整文档: [DEPLOY.md](./DEPLOY.md)

祝部署顺利！🎉
