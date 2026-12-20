export function extractJsonPayload(content = '') {
    const fencedMatch = content.match(/```json\s*([\s\S]*?)```/i) || content.match(/```\s*([\s\S]*?)```/i);
    const raw = fencedMatch ? fencedMatch[1] : content;
    const trimmed = raw.trim();
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start === -1 || end === -1 || end <= start) {
        throw new Error('模型未返回有效 JSON');
    }
    return trimmed.slice(start, end + 1);
}

export function normalizeCustomUnit(unit) {
    if (!unit || typeof unit !== 'object') {
        throw new Error('自定义单元格式错误');
    }

    const title = typeof unit.title === 'string' ? unit.title.trim() : '';
    if (!title) {
        throw new Error('单元标题不能为空');
    }

    if (!Array.isArray(unit.questions) || unit.questions.length === 0) {
        throw new Error('至少需要 1 道题目');
    }

    const questions = unit.questions.map((question, index) => {
        if (!question || typeof question !== 'object') {
            throw new Error(`第 ${index + 1} 题格式错误`);
        }

        const prompt = typeof question.question === 'string' ? question.question.trim() : '';
        const options = Array.isArray(question.options)
            ? question.options.map(option => typeof option === 'string' ? option.trim() : '')
            : [];
        const correct = typeof question.correct === 'string' ? question.correct.trim().toUpperCase() : '';
        const explanation = typeof question.explanation === 'string' ? question.explanation.trim() : '';
        const category = typeof question.category === 'string' ? question.category.trim() : '';

        if (!prompt) {
            throw new Error(`第 ${index + 1} 题缺少题目内容`);
        }
        if (options.length !== 4 || options.some(option => !option)) {
            throw new Error(`第 ${index + 1} 题必须提供 4 个完整选项`);
        }
        if (!['A', 'B', 'C', 'D'].includes(correct)) {
            throw new Error(`第 ${index + 1} 题的答案必须是 A、B、C、D 之一`);
        }

        return {
            question: prompt,
            options,
            correct,
            explanation: explanation || '请回顾题意与选项关系，再重新整理解题步骤。',
            category: category || title
        };
    });

    return { title, questions };
}
