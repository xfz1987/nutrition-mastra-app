import 'dotenv/config';
import { mastra } from '../src/mastra';

/**
 * AI Agent 分析模式测试
 * 强制使用 AI Agent 模式（nutrition-agent 调用 nutrition-tool）
 */
async function testAgentMode() {
	console.log('🚀 测试 AI Agent 分析模式...\n');

	// 临时覆盖环境变量
	const originalValue = process.env.USE_AGENT_FOR_ANALYSIS;
	process.env.USE_AGENT_FOR_ANALYSIS = 'true';

	try {
		const workflow = mastra.getWorkflow('nutritionWorkflow');

		const testCase = {
			gender: '男' as const,
			age: 35,
			height: 180,
			weight: 90,
		};

		console.log('📋 测试用户信息：');
		console.log(`  性别: ${testCase.gender}`);
		console.log(`  年龄: ${testCase.age}岁`);
		console.log(`  身高: ${testCase.height}cm`);
		console.log(`  体重: ${testCase.weight}kg\n`);

		console.log('⏳ 执行工作流（使用 AI Agent）...\n');
		const run = await workflow.createRunAsync();
		const result = await run.start({
			inputData: testCase,
		});

		if (result.status === 'success') {
			const report = result.result;
			console.log('✅ AI Agent 模式执行成功！\n');

			console.log('📊 健康分析结果：');
			console.log(
				`  状态: ${report.healthAnalysis.status === '0' ? '良好' : '不健康'}`
			);
			console.log(
				`  体重分类: ${
					report.healthAnalysis.isFat === '0'
						? '正常'
						: report.healthAnalysis.isFat === '1'
						? '偏瘦'
						: report.healthAnalysis.isFat === '2'
						? '超重'
						: '肥胖'
				}`
			);
			console.log(
				`  目标体重: ${report.healthAnalysis.target[0]}-${report.healthAnalysis.target[1]} kg`
			);
			console.log(`  建议: ${report.healthAnalysis.suggestions}`);

			console.log('\n🍽️  饮食计划：');
			console.log(
				`  早餐: ${report.dietPlan.breakfast.foods.join(', ')} (${
					report.dietPlan.breakfast.calories
				}卡)`
			);
			console.log(
				`  午餐: ${report.dietPlan.lunch.foods.join(', ')} (${
					report.dietPlan.lunch.calories
				}卡)`
			);
			console.log(
				`  晚餐: ${report.dietPlan.dinner.foods.join(', ')} (${
					report.dietPlan.dinner.calories
				}卡)`
			);

			console.log('\n🏃 运动计划：');
			console.log(`  类型: ${report.exercisePlan.type}`);
			console.log(`  活动: ${report.exercisePlan.activities.join(', ')}`);
			console.log(`  时长: ${report.exercisePlan.duration}`);
			console.log(`  强度: ${report.exercisePlan.intensity}`);

			console.log(`\n✅ 分析模式: ${report.analysisMode}`);

			// 验证 agent 是否调用了 tool
			if (report.healthAnalysis.basis.includes('BMI')) {
				console.log('✅ 确认: nutrition-agent 成功调用了 nutrition-tool');
			}
		} else {
			console.error('❌ 失败:', (result as any).error);
			process.exit(1);
		}

		console.log('\n✅ AI Agent 模式测试完成！');
	} catch (error) {
		console.error('💥 测试失败：', error);
		process.exit(1);
	} finally {
		// 恢复原始值
		if (originalValue !== undefined) {
			process.env.USE_AGENT_FOR_ANALYSIS = originalValue;
		}
	}
}

testAgentMode();
