import 'dotenv/config';
import { mastra } from '../src/mastra';
import { USE_AGENT_FOR_ANALYSIS } from '../src/mastra/workflows/nutrition-workflow';

/**
 * 营养健康工作流测试
 * 根据 .env 中的 USE_AGENT_FOR_ANALYSIS 配置自动选择测试模式
 */
async function testNutritionWorkflow() {
	console.log('🚀 开始测试营养健康工作流...\n');

	// 显示当前模式
	console.log('⚙️  当前模式:', USE_AGENT_FOR_ANALYSIS ? 'AI Agent 分析' : '快速计算');
	console.log('   (可通过 .env 中的 USE_AGENT_FOR_ANALYSIS 切换)\n');

	try {
		// 获取 workflow
		const workflow = mastra.getWorkflow('nutritionWorkflow');

		// 测试用例
		const testCase = {
			gender: '男' as const,
			age: 25,
			height: 175,
			weight: 85,
		};

		console.log('📋 测试用户信息：');
		console.log(`  性别: ${testCase.gender}`);
		console.log(`  年龄: ${testCase.age}岁`);
		console.log(`  身高: ${testCase.height}cm`);
		console.log(`  体重: ${testCase.weight}kg\n`);

		// 执行 workflow
		console.log('⏳ 执行工作流中...\n');
		const run = await workflow.createRunAsync();
		const result = await run.start({
			inputData: testCase,
		});

		if (result.status === 'success') {
			console.log('✅ 工作流执行成功！\n');
			console.log('📊 完整健康报告：');
			console.log(JSON.stringify(result.result, null, 2));

			// 验证结果结构
			const report = result.result;
			console.log('\n✅ 结果验证：');
			console.log('  - 用户信息:', report.userInfo ? '✓' : '✗');
			console.log('  - 健康分析:', report.healthAnalysis ? '✓' : '✗');
			console.log('  - 饮食计划:', report.dietPlan ? '✓' : '✗');
			console.log('  - 运动计划:', report.exercisePlan ? '✓' : '✗');
			console.log('  - 分析模式:', report.analysisMode);
		} else if (result.status === 'failed') {
			console.error('❌ 工作流执行失败：', result.error);
			process.exit(1);
		} else {
			console.log('⏸️  工作流已暂停：', result.suspended);
		}
	} catch (error) {
		console.error('💥 执行出错：', error);
		process.exit(1);
	}
}

// 运行测试
testNutritionWorkflow();
