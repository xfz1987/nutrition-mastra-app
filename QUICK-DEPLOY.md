# 🚀 快速部署指南

## 5 分钟部署到 Cloudflare Workers

### 前提条件
- ✅ Cloudflare 账号
- ✅ OpenAI API Key
- ✅ 已运行 `pnpm install`

---

## 步骤 1: 运行部署前检查

```bash
./scripts/pre-deploy-check.sh
```

如果所有检查通过，继续下一步。

---

## 步骤 2: 登录 Cloudflare（如果未登录）

```bash
npx wrangler login
```

---

## 步骤 3: 配置环境变量

### 本地开发
编辑 `.dev.vars` 文件：
```bash
OPENAI_API_KEY=your_openai_key_here
USE_AGENT_FOR_ANALYSIS=false
```

### 生产环境
设置 secret：
```bash
npx wrangler secret put OPENAI_API_KEY
```

输入你的 OpenAI API Key 并回车。

---

## 步骤 4: 本地测试（可选但推荐）

```bash
# 启动本地开发服务器
pnpm run dev:worker

# 在另一个终端测试
curl http://localhost:8787/health
```

测试通过后按 `Ctrl+C` 停止。

---

## 步骤 5: 部署！

```bash
pnpm run deploy:worker
```

等待部署完成，你会看到类似输出：

```
✨ Successfully deployed!
🌏 URL: https://nutrition-mastra-worker.<your-account>.workers.dev
```

---

## 步骤 6: 测试部署

```bash
# 保存你的 Worker URL
export WORKER_URL="https://nutrition-mastra-worker.<your-account>.workers.dev"

# 测试健康检查
curl $WORKER_URL/health

# 测试营养分析
curl -X POST $WORKER_URL/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "gender": "男",
    "age": 25,
    "height": 175,
    "weight": 85
  }'
```

---

## 🎉 完成！

你的 API 现在已经运行在 Cloudflare Workers 上了！

### 下一步

- 📊 查看 [Cloudflare Dashboard](https://dash.cloudflare.com/) 监控请求
- 📖 阅读 [DEPLOY.md](./DEPLOY.md) 了解更多配置选项
- 🔧 根据需求调整 `wrangler.toml` 配置

---

## 常见问题

### Q: 本地开发时找不到 API Key？
A: 确保 `.dev.vars` 文件存在并包含：
```bash
OPENAI_API_KEY=your_key_here
```

### Q: 部署失败怎么办？
A: 查看错误信息，常见原因：
- 生产环境 API Key 未设置：运行 `npx wrangler secret put OPENAI_API_KEY`
- 未登录：运行 `npx wrangler login`

### Q: 如何更新部署？
A: 修改代码后重新运行 `pnpm run deploy:worker`

### Q: 如何回滚？
A: Cloudflare Workers 支持版本管理，在 Dashboard 中可以回滚到之前的版本

### Q: 成本如何？
A:
- 免费计划：100,000 请求/天
- 付费计划：$5/月 + $0.50/百万请求

---

## 技巧

### 1. 使用快速计算模式节省成本

在 `wrangler.toml` 中：
```toml
[vars]
USE_AGENT_FOR_ANALYSIS = "false"  # 推荐
```

### 2. 查看实时日志

```bash
npx wrangler tail
```

### 3. 限速保护

建议在 Cloudflare Dashboard 中配置 Rate Limiting。

---

需要帮助？查看 [DEPLOY.md](./DEPLOY.md) 获取完整文档。
