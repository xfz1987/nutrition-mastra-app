/**
 * Cloudflare Worker 入口文件
 * 提供 HTTP API 接口调用 nutrition workflow
 */

import { mastra } from './mastra';

// 定义环境变量类型
interface Env {
	OPENAI_API_KEY: string;
	USE_AGENT_FOR_ANALYSIS?: string;
}

// 请求体类型
interface NutritionRequest {
	gender: '男' | '女';
	age: number;
	height: number;
	weight: number;
}

// 响应体类型
interface ApiResponse {
	success: boolean;
	data?: any;
	error?: string;
	message?: string;
}

export default {
	async fetch(request: Request, env: Env): Promise<Response> {
		// CORS 头
		const corsHeaders = {
			'Access-Control-Allow-Origin': '*',
			'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
			'Access-Control-Allow-Headers': 'Content-Type',
		};

		// 处理 OPTIONS 预检请求
		if (request.method === 'OPTIONS') {
			return new Response(null, { headers: corsHeaders });
		}

		try {
			const url = new URL(request.url);

			// 路由 1: 健康检查
			if (url.pathname === '/health' || url.pathname === '/') {
				return Response.json(
					{
						success: true,
						message: 'Nutrition Mastra API is running',
						version: '1.0.0',
						endpoints: {
							analyze: 'POST /api/analyze',
							health: 'GET /health',
						},
					},
					{ headers: corsHeaders }
				);
			}

			// 路由 2: 营养分析接口
			if (url.pathname === '/api/analyze' && request.method === 'POST') {
				// 设置环境变量
				if (env.OPENAI_API_KEY) {
					process.env.OPENAI_API_KEY = env.OPENAI_API_KEY;
				}
				if (env.USE_AGENT_FOR_ANALYSIS !== undefined) {
					process.env.USE_AGENT_FOR_ANALYSIS = env.USE_AGENT_FOR_ANALYSIS;
				}

				// 解析请求体
				const body = (await request.json()) as NutritionRequest;

				// 验证输入
				const validation = validateInput(body);
				if (!validation.valid) {
					return Response.json(
						{
							success: false,
							error: 'Validation Error',
							message: validation.error,
						} as ApiResponse,
						{ status: 400, headers: corsHeaders }
					);
				}

				// 调用 workflow
				const workflow = mastra.getWorkflow('nutritionWorkflow');
				const run = await workflow.createRunAsync();

				const result = await run.start({
					inputData: {
						gender: body.gender,
						age: body.age,
						height: body.height,
						weight: body.weight,
					},
				});

				// 返回结果
				if (result.status === 'success') {
					return Response.json(
						{
							success: true,
							data: result.result,
						} as ApiResponse,
						{ headers: corsHeaders }
					);
				} else if (result.status === 'failed') {
					return Response.json(
						{
							success: false,
							error: 'Workflow Error',
							message: result.error?.message || 'Workflow execution failed',
						} as ApiResponse,
						{ status: 500, headers: corsHeaders }
					);
				} else {
					return Response.json(
						{
							success: false,
							error: 'Workflow Suspended',
							message: 'Workflow execution was suspended',
						} as ApiResponse,
						{ status: 500, headers: corsHeaders }
					);
				}
			}

			// 404 处理
			return Response.json(
				{
					success: false,
					error: 'Not Found',
					message: `Endpoint ${url.pathname} not found`,
				} as ApiResponse,
				{ status: 404, headers: corsHeaders }
			);
		} catch (error) {
			console.error('Worker error:', error);
			return Response.json(
				{
					success: false,
					error: 'Internal Server Error',
					message: error instanceof Error ? error.message : 'Unknown error',
				} as ApiResponse,
				{ status: 500, headers: corsHeaders }
			);
		}
	},
};

/**
 * 验证输入数据
 */
function validateInput(body: any): { valid: boolean; error?: string } {
	if (!body) {
		return { valid: false, error: '请提供请求体' };
	}

	if (!body.gender || !['男', '女'].includes(body.gender)) {
		return { valid: false, error: '性别必须是"男"或"女"' };
	}

	if (typeof body.age !== 'number' || body.age < 1 || body.age > 120) {
		return { valid: false, error: '年龄必须是 1-120 之间的数字' };
	}

	if (typeof body.height !== 'number' || body.height < 50 || body.height > 250) {
		return { valid: false, error: '身高必须是 50-250 之间的数字（厘米）' };
	}

	if (typeof body.weight !== 'number' || body.weight < 10 || body.weight > 300) {
		return { valid: false, error: '体重必须是 10-300 之间的数字（公斤）' };
	}

	return { valid: true };
}
