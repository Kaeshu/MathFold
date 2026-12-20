import { Router } from 'express';
import OpenAI from 'openai';
import { extractJsonPayload, normalizeCustomUnit } from '../custom-unit.js';

export function createAiRouter(config) {
    const router = Router();
    const { apiKey, baseURL, model, timeout, maxRetries } = config;
    const openai = apiKey ? new OpenAI({ apiKey, baseURL, timeout, maxRetries }) : null;

    router.use((req, res, next) => {
        if (!openai) return res.status(503).json({ error: '尚未設定 AI API 金鑰' });
        next();
    });

    router.post('/format-custom-unit', async (req, res) => {
        try {
            const { rawInput, titleHint } = req.body ?? {};
            const input = typeof rawInput === 'string' ? rawInput.trim() : '';
            const title = typeof titleHint === 'string' ? titleHint.trim() : '';

            if (!input) {
                return res.status(400).json({ error: '請提供要整理的題目內容' });
            }

            const prompt = `
你是一個小學數學題庫整理助手。請把使用者提供的原始內容整理成嚴格 JSON，不能輸出任何 JSON 以外的文字。

輸出格式必須完全符合：
{
  "title": "單元標題",
  "questions": [
    {
      "question": "題目文字",
      "options": ["選項A", "選項B", "選項C", "選項D"],
      "correct": "A",
      "explanation": "簡潔解析",
      "category": "知識點分類"
    }
  ]
}

整理規則：
1. 必須產出 4 個選項。
2. correct 只能是 A、B、C、D。
3. 若原文沒有標題，可根據內容補一個簡潔標題。
4. 若缺少 explanation 或 category，請合理補齊。
5. 若內容混亂，請在不改變題意的前提下修正格式與語句。

標題提示：${title || '未提供'}

原始內容：
${input}
`.trim();

            const completion = await openai.chat.completions.create({
                model,
                messages: [
                    { role: 'system', content: '你只會輸出可被 JSON.parse 解析的 JSON 物件。' },
                    { role: 'user', content: prompt }
                ],
            });

            const content = completion.choices?.[0]?.message?.content || '';
            const unit = normalizeCustomUnit(JSON.parse(extractJsonPayload(content)));
            if (title) unit.title = title;

            res.json({ unit });
        } catch (error) {
            console.error('AI Custom Format Error:', error.message);
            res.status(500).json({ error: error.message || 'AI 格式化暫時不可用' });
        }
    });

    // AI Analysis Endpoint
    router.post('/analyze-performance', async (req, res) => {
        try {
            const { weaknesses, strengths, totalAccuracy, wrongDetails } = req.body;

            let prompt = `你是一个专业的数学老师。根据学生的答题表现，给出详细且富有鼓励性的学习建议。
答题情况如下：
- 总正确率: ${totalAccuracy}%
- 薄弱环节: ${weaknesses.join(', ') || '无'}
- 擅长环节: ${strengths.join(', ') || '无'}
`;

            if (wrongDetails && wrongDetails.length > 0) {
                prompt += `\n学生在本次测验中做错了以下题目：\n`;
                wrongDetails.forEach((q, i) => {
                    prompt += `\n${i + 1}. 题目：${q.question}\n   学生选择：${q.userAnswer}\n   正确答案：${q.correct}\n   知识点类别：${q.category}`;
                });
                prompt += `\n\n请针对以上错误题目，深入分析学生到底在哪些具体概念或解题思路上存在盲点，并针对这些痛点给出实质性的学习建议与改进方法。`;
            } else {
                prompt += `\n\n该学生本次测验全对，请给出进一步提升的建议。`;
            }

            const completion = await openai.chat.completions.create({
                model,
                messages: [{ role: 'user', content: prompt }],
            });

            res.json({ suggestions: completion.choices[0].message.content });
        } catch (error) {
            console.error('AI Analysis Error:', error.message);
            res.status(500).json({ error: error.message || 'AI 服务暂时不可用' });
        }
    });

    // AI Solver Endpoint
    router.post('/solve-question', async (req, res) => {
        try {
            const { question, userThoughts, history } = req.body;

            const messages = [
                { role: 'system', content: '你是一个专业的数学辅导老师。请解答小学数学题，提供具体的步骤说明，并以引导学生思考为主。' },
                { role: 'user', content: `题目：${question}` }
            ];

            if (history && Array.isArray(history)) {
                history.forEach(msg => {
                    if (msg.role && msg.content) {
                        messages.push({ role: msg.role, content: msg.content });
                    }
                });
            }

            if (userThoughts) {
                messages.push({ role: 'user', content: `我的疑问/想法：${userThoughts}\n请针对我的疑问进行引导和解答，并指出我想法中正确或错误的地方。` });
            }

            const completion = await openai.chat.completions.create({
                model,
                messages: messages,
            });

            res.json({ explanation: completion.choices[0].message.content });
        } catch (error) {
            console.error('AI Solver Error:', error.message);
            res.status(500).json({ error: error.message || 'AI 解答暂时不可用' });
        }
    });

    router.get('/config', async (req, res) => {
        const info = { baseURL, model, timeout, maxRetries, apiKeyConfigured: Boolean(apiKey) };

        try {
            const completion = await openai.chat.completions.create({
                model,
                messages: [{ role: 'user', content: 'Hello' }],
                max_tokens: 5,
            });
            res.json({
                ...info,
                status: 'connected',
                testResponse: completion.choices[0]?.message?.content?.substring(0, 50) || 'OK'
            });
        } catch (error) {
            res.json({
                ...info,
                status: 'error',
                error: error.message
            });
        }
    });

    return router;
}
