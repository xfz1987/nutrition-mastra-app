#!/bin/bash

# 部署前检查脚本
# 确保所有必需的配置都已就绪

set -e

echo "🔍 开始部署前检查..."
echo ""

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 检查计数
ERRORS=0
WARNINGS=0

# 1. 检查 Node.js 版本
echo "1️⃣  检查 Node.js 版本..."
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 20 ]; then
    echo -e "${RED}❌ Node.js 版本过低 (需要 >= 20.9.0)${NC}"
    ERRORS=$((ERRORS + 1))
else
    echo -e "${GREEN}✅ Node.js 版本符合要求${NC}"
fi
echo ""

# 2. 检查必需文件
echo "2️⃣  检查必需文件..."
FILES=(
    "src/worker.ts"
    "wrangler.toml"
    "src/mastra/index.ts"
    "src/mastra/workflows/nutrition-workflow.ts"
    "src/mastra/agents/nutrition-agent.ts"
    "src/mastra/agents/suggest-agent.ts"
    "src/mastra/tools/nutrition-tool.ts"
)

for file in "${FILES[@]}"; do
    if [ -f "$file" ]; then
        echo -e "${GREEN}✅ $file${NC}"
    else
        echo -e "${RED}❌ 缺少文件: $file${NC}"
        ERRORS=$((ERRORS + 1))
    fi
done
echo ""

# 3. 检查依赖
echo "3️⃣  检查依赖..."
if [ ! -d "node_modules" ]; then
    echo -e "${RED}❌ node_modules 不存在，请运行: pnpm install${NC}"
    ERRORS=$((ERRORS + 1))
else
    echo -e "${GREEN}✅ 依赖已安装${NC}"
fi

if [ ! -f "node_modules/wrangler/bin/wrangler.js" ]; then
    echo -e "${RED}❌ wrangler 未安装${NC}"
    ERRORS=$((ERRORS + 1))
else
    echo -e "${GREEN}✅ wrangler 已安装${NC}"
fi
echo ""

# 4. 检查环境变量（本地开发）
echo "4️⃣  检查本地开发环境变量..."
if [ -f ".dev.vars" ]; then
    echo -e "${GREEN}✅ .dev.vars 文件存在${NC}"

    if grep -q "OPENAI_API_KEY" .dev.vars; then
        echo -e "${GREEN}✅ OPENAI_API_KEY 已配置（本地开发）${NC}"
    else
        echo -e "${YELLOW}⚠️  .dev.vars 中未找到 OPENAI_API_KEY${NC}"
        WARNINGS=$((WARNINGS + 1))
    fi
else
    echo -e "${YELLOW}⚠️  .dev.vars 文件不存在（本地开发需要）${NC}"
    echo -e "${YELLOW}   创建方式: echo 'OPENAI_API_KEY=your_key' > .dev.vars${NC}"
    WARNINGS=$((WARNINGS + 1))
fi
echo ""

# 5. 检查 TypeScript 配置
echo "5️⃣  检查 TypeScript 配置..."
if [ -f "tsconfig.json" ]; then
    echo -e "${GREEN}✅ tsconfig.json 存在${NC}"
else
    echo -e "${YELLOW}⚠️  tsconfig.json 不存在${NC}"
    WARNINGS=$((WARNINGS + 1))
fi
echo ""

# 6. 检查 Cloudflare 登录状态
echo "6️⃣  检查 Cloudflare 登录状态..."
if npx wrangler whoami &> /dev/null; then
    echo -e "${GREEN}✅ 已登录 Cloudflare${NC}"
else
    echo -e "${YELLOW}⚠️  未登录 Cloudflare，请运行: npx wrangler login${NC}"
    WARNINGS=$((WARNINGS + 1))
fi
echo ""

# 7. 检查 secrets
echo "7️⃣  检查 Cloudflare secrets..."
if npx wrangler whoami &> /dev/null; then
    SECRET_COUNT=$(npx wrangler secret list 2>/dev/null | grep -c "OPENAI_API_KEY" || true)
    if [ "$SECRET_COUNT" -gt 0 ]; then
        echo -e "${GREEN}✅ OPENAI_API_KEY secret 已设置${NC}"
    else
        echo -e "${YELLOW}⚠️  OPENAI_API_KEY secret 未设置，部署前请运行:${NC}"
        echo -e "${YELLOW}   wrangler secret put OPENAI_API_KEY${NC}"
        WARNINGS=$((WARNINGS + 1))
    fi
else
    echo -e "${YELLOW}⚠️  跳过 secrets 检查（未登录）${NC}"
fi
echo ""

# 总结
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📊 检查总结"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

if [ $ERRORS -eq 0 ] && [ $WARNINGS -eq 0 ]; then
    echo -e "${GREEN}🎉 所有检查通过！可以开始部署。${NC}"
    echo ""
    echo "下一步操作："
    echo "  1. 本地测试: pnpm run dev:worker"
    echo "  2. 部署: pnpm run deploy:worker"
    exit 0
elif [ $ERRORS -eq 0 ]; then
    echo -e "${YELLOW}⚠️  发现 $WARNINGS 个警告${NC}"
    echo "建议修复警告后再部署，或者继续部署（风险自负）"
    exit 0
else
    echo -e "${RED}❌ 发现 $ERRORS 个错误和 $WARNINGS 个警告${NC}"
    echo "请修复错误后再部署"
    exit 1
fi
