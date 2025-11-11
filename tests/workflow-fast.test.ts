import 'dotenv/config';
import { mastra } from '../src/mastra';

/**
 * 快速计算模式测试
 * 强制使用快速计算模式（不调用 AI Agent）
 */
async function testFastMode() {
	console.log('🚀 测试快速计算模式...\n');

	// 临时覆盖环境变量
	const originalValue = process.env.USE_AGENT_FOR_ANALYSIS;
	process.env.USE_AGENT_FOR_ANALYSIS = 'false';

	try {
		const workflow = mastra.getWorkflow('nutritionWorkflow');

		const testCases = [
			{
				name: '正常体重',
				data: { gender: '女' as const, age: 30, height: 165, weight: 55 },
			},
			{
				name: '超重',
				data: { gender: '男' as const, age: 25, height: 175, weight: 85 },
			},
			{
				name: '偏瘦',
				data: { gender: '女' as const, age: 22, height: 160, weight: 42 },
			},
		];

		for (const testCase of testCases) {
			console.log(`\n📋 测试用例: ${testCase.name}`);
			console.log(`   ${testCase.data.gender}, ${testCase.data.age}岁, ${testCase.data.height}cm, ${testCase.data.weight}kg`);

			const run = await workflow.createRunAsync();
			const result = await run.start({
				inputData: testCase.data,
			});

			if (result.status === 'success') {
				const report = result.result;
				console.log(`   ✅ BMI: ${report.healthAnalysis.basis.match(/BMI：(\d+\.\d+)/)?.[1]}`);
				console.log(`   ✅ 状态: ${report.healthAnalysis.isFat === '0' ? '正常' :
					report.healthAnalysis.isFat === '1' ? '偏瘦' :
					report.healthAnalysis.isFat === '2' ? '超重' : '肥胖'}`);
				console.log(`   ✅ 目标体重: ${report.healthAnalysis.target[0]}-${report.healthAnalysis.target[1]} kg`);
				console.log(`   ✅ 模式: ${report.analysisMode}`);
			} else if (result.status === 'failed') {
				console.error(`   ❌ 失败: ${result.error}`);
			} else {
				console.log(`   ⏸️  已暂停`);
			}
		}

		console.log('\n✅ 快速计算模式测试完成！');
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

testFastMode();
