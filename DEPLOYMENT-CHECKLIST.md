# 📋 部署检查清单

## 部署前必须完成的事项

### ✅ 代码准备

- [x] **Worker 入口文件**: `src/worker.ts` 已创建
- [x] **Workflow 文件**: `src/mastra/workflows/nutrition-workflow.ts` 完整
- [x] **Agent 文件**: nutrition-agent 和 suggest-agent 都存在
- [x] **Tool 文件**: nutrition-tool 已实现
- [x] **Mastra 配置**: `src/mastra/index.ts` 注册了所有资源

### ✅ 配置文件

- [x] **wrangler.toml**: Cloudflare Worker 配置文件已创建
  - Worker 名称已设置
  - 入口文件指向 `src/worker.ts`
  - Node.js 兼容性已启用
  - 环境变量已配置

- [x] **package.json**: 依赖配置完整
  - `@mastra/core` 已安装
  - `wrangler` 已安装
  - 构建脚本已配置

- [x] **tsconfig.json**: TypeScript 配置存在

### ✅ 环境准备

- [ ] **Cloudflare 账号**: 已注册并登录
  ```bash
  npx wrangler login
  ```

- [ ] **OpenAI API Key**: 已准备好
  - 有足够的配额
  - API Key 有效

- [ ] **本地开发环境**: `.dev.vars` 文件已配置
  ```bash
  # .dev.vars
  OPENAI_API_KEY=your_key_here
  USE_AGENT_FOR_ANALYSIS=false
  ```

- [ ] **生产环境 Secrets**: 通过 wrangler secret 设置
  ```bash
  npx wrangler secret put OPENAI_API_KEY
  ```

### ✅ 测试验证

- [ ] **本地测试通过**:
  ```bash
  # 快速计算模式
  npx tsx tests/workflow-fast.test.ts

  # AI Agent 模式（可选）
  npx tsx tests/workflow-agent.test.ts
  ```

- [ ] **本地 Worker 测试**:
  ```bash
  pnpm run dev:worker
  # 然后测试 /health 和 /api/analyze 接口
  ```

- [ ] **部署前检查通过**:
  ```bash
  ./scripts/pre-deploy-check.sh
  ```

### ✅ 部署配置

- [ ] **选择分析模式**: 在 `wrangler.toml` 中配置
  ```toml
  [vars]
  USE_AGENT_FOR_ANALYSIS = "false"  # 推荐快速模式
  ```

- [ ] **Worker 名称**: 确认没有冲突
  - 检查 `wrangler.toml` 中的 `name` 字段
  - 确保名称唯一

- [ ] **路由配置**: 如果使用自定义域名
  ```toml
  [env.production]
  routes = [
    { pattern = "api.yourdomain.com", zone_name = "yourdomain.com" }
  ]
  ```

### ✅ 安全检查

- [ ] **.dev.vars 文件**: 确保不会被提交
  - 已添加到 `.gitignore`
  - 仅用于本地开发
  - 包含 `OPENAI_API_KEY`

- [ ] **Secrets 管理**: 生产环境 API Key 通过 wrangler secret 设置，不在代码中

- [ ] **CORS 配置**: 根据需要调整 `src/worker.ts` 中的 CORS 设置

### ✅ 监控准备

- [ ] **日志**: 了解如何查看日志
  ```bash
  npx wrangler tail
  ```

- [ ] **Dashboard**: 知道如何访问 Cloudflare Dashboard
  - 请求统计
  - 错误监控
  - 性能指标

### ✅ 成本考虑

- [ ] **免费额度**: 了解 Cloudflare Workers 免费计划限制
  - 100,000 请求/天
  - 10ms CPU 时间/请求

- [ ] **OpenAI 成本**: 估算 API 调用成本
  - 快速模式: 1 次 API 调用/请求
  - AI Agent 模式: 2 次 API 调用/请求

- [ ] **升级计划**: 如果需要更多资源，准备好升级

### ✅ 文档准备

- [x] **部署文档**: `DEPLOY.md` 已创建
- [x] **快速指南**: `QUICK-DEPLOY.md` 已创建
- [x] **API 文档**: 接口说明已包含在 DEPLOY.md 中

---

## 部署后验证

### 立即验证

- [ ] **健康检查**: GET /health 返回 200
- [ ] **分析接口**: POST /api/analyze 返回正确结果
- [ ] **错误处理**: 无效输入返回 400 错误
- [ ] **CORS**: 跨域请求正常工作

### 性能验证

- [ ] **响应时间**:
  - 快速模式: < 5 秒
  - AI Agent 模式: < 30 秒

- [ ] **错误率**: < 1%

### 监控设置

- [ ] **设置告警**: 在 Cloudflare Dashboard 中配置告警
- [ ] **日志监控**: 定期查看错误日志

---

## 问题排查

如果部署失败，按以下顺序检查：

1. **运行检查脚本**:
   ```bash
   ./scripts/pre-deploy-check.sh
   ```

2. **检查日志**:
   ```bash
   npx wrangler tail
   ```

3. **验证配置**:
   - `wrangler.toml` 语法正确
   - API Key 已设置
   - 依赖已安装

4. **查看 Dashboard**:
   - 访问 Cloudflare Dashboard
   - 查看具体错误信息

---

## 完成标准

当以下所有项都完成时，说明部署准备就绪：

- ✅ 所有必需文件存在
- ✅ 配置文件正确
- ✅ 本地测试通过
- ✅ 部署前检查通过
- ✅ Cloudflare 已登录
- ✅ Secrets 已设置
- ✅ 文档已准备

---

## 部署命令

当所有检查完成后，运行：

```bash
pnpm run deploy:worker
```

祝部署顺利！🚀
