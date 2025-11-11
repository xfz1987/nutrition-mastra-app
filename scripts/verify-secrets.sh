#!/bin/bash

# 验证生产环境 secrets 配置脚本

echo "🔍 验证 Cloudflare Secrets 配置..."
echo ""

# 检查是否登录
if ! npx wrangler whoami &> /dev/null; then
    echo "❌ 未登录 Cloudflare，请运行: npx wrangler login"
    exit 1
fi

echo "✅ 已登录 Cloudflare"
echo ""

# 列出所有 secrets
echo "📋 当前已配置的 Secrets:"
npx wrangler secret list

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# 检查 OPENAI_API_KEY 是否存在
if npx wrangler secret list 2>/dev/null | grep -q "OPENAI_API_KEY"; then
    echo "✅ OPENAI_API_KEY 已设置"
    echo ""
    echo "🎉 可以开始部署！运行："
    echo "   pnpm run deploy:worker"
else
    echo "⚠️  OPENAI_API_KEY 未设置"
    echo ""
    echo "请先设置 API Key："
    echo "   npx wrangler secret put OPENAI_API_KEY"
    exit 1
fi
