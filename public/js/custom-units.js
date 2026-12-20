function updateCustomUnitModalStatus(message, tone = 'default') {
    const el = document.getElementById('customUnitModalStatus');
    const toneClasses = {
        default: 'text-ink-600',
        success: 'text-moss-600',
        error: 'text-red-500'
    };
    el.className = `min-h-[48px] text-sm leading-relaxed ${toneClasses[tone] || toneClasses.default}`;
    el.textContent = message;
}

function setCustomModalLoading(isLoading, target = 'all') {
    const formatBtn = document.getElementById('customUnitFormatBtn');
    const saveBtn = document.getElementById('customUnitSaveBtn');

    if (target === 'all' || target === 'format') {
        formatBtn.disabled = isLoading;
        formatBtn.classList.toggle('opacity-60', isLoading);
        formatBtn.classList.toggle('cursor-not-allowed', isLoading);
    }

    if (target === 'all' || target === 'save') {
        saveBtn.disabled = isLoading;
        saveBtn.classList.toggle('opacity-60', isLoading);
        saveBtn.classList.toggle('cursor-not-allowed', isLoading);
    }
}

function normalizeCustomQuestion(question, index, fallbackCategory) {
    if (!question || typeof question !== 'object') {
        throw new Error(`第 ${index + 1} 題格式錯誤`);
    }

    const normalized = {
        question: typeof question.question === 'string' ? question.question.trim() : '',
        options: Array.isArray(question.options) ? question.options.map(option => String(option ?? '').trim()) : [],
        correct: typeof question.correct === 'string' ? question.correct.trim().toUpperCase() : '',
        explanation: typeof question.explanation === 'string' ? question.explanation.trim() : '',
        category: typeof question.category === 'string' ? question.category.trim() : fallbackCategory
    };

    if (!normalized.question) throw new Error(`第 ${index + 1} 題缺少題目文字`);
    if (normalized.options.length !== 4 || normalized.options.some(option => !option)) {
        throw new Error(`第 ${index + 1} 題必須提供 4 個完整選項`);
    }
    if (!['A', 'B', 'C', 'D'].includes(normalized.correct)) {
        throw new Error(`第 ${index + 1} 題答案必須是 A、B、C、D`);
    }

    normalized.explanation = normalized.explanation || '請重新檢查題目中的條件與選項差異。';
    normalized.category = normalized.category || fallbackCategory || '自訂單元';
    return normalized;
}

function parseCustomUnitPayload(rawInput, titleOverride = '') {
    const content = typeof rawInput === 'string' ? rawInput.trim() : '';
    if (!content) throw new Error('請先輸入題目內容');

    let parsed;
    try {
        parsed = JSON.parse(content);
    } catch (error) {
        throw new Error('目前內容不是有效 JSON，請先手動修正格式或使用 AI 格式化');
    }

    if (Array.isArray(parsed)) {
        parsed = { title: titleOverride || '自訂單元', questions: parsed };
    }

    const title = (titleOverride || parsed.title || '').trim();
    if (!title) throw new Error('請填寫單元名稱');
    if (!Array.isArray(parsed.questions) || parsed.questions.length === 0) {
        throw new Error('至少需要 1 道題目');
    }

    return {
        title,
        questions: parsed.questions.map((question, index) => normalizeCustomQuestion(question, index, title))
    };
}

function getCustomUnits() {
    const raw = localStorage.getItem(CUSTOM_UNITS_STORAGE_KEY);
    if (!raw) return [];

    try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        return parsed.map(unit => {
            const title = typeof unit.title === 'string' ? unit.title.trim() : '';
            if (!title || !Array.isArray(unit.questions)) return null;
            return {
                id: unit.id || `custom-${Date.now()}`,
                title,
                createdAt: unit.createdAt || new Date().toISOString(),
                questions: unit.questions.map((question, index) => normalizeCustomQuestion(question, index, title))
            };
        }).filter(Boolean);
    } catch (error) {
        console.warn('讀取自訂單元失敗', error);
        return [];
    }
}

function saveCustomUnits(units) {
    localStorage.setItem(CUSTOM_UNITS_STORAGE_KEY, JSON.stringify(units));
}

function openCustomUnitModal() {
    hideCustomUnitContextMenu();
    document.getElementById('customUnitModal').classList.remove('hidden');
    document.getElementById('customUnitModal').classList.add('flex');
    document.body.classList.add('overflow-hidden');
    updateCustomUnitModalStatus('尚未開始處理。你可以先手動輸入，也可以直接貼一段原始題目。');
    setCustomModalLoading(false, 'all');
    setTimeout(() => document.getElementById('customUnitTitle').focus(), 30);
}

function closeCustomUnitModal() {
    document.getElementById('customUnitModal').classList.add('hidden');
    document.getElementById('customUnitModal').classList.remove('flex');
    document.body.classList.remove('overflow-hidden');
    document.getElementById('customUnitTitle').value = '';
    document.getElementById('customUnitInput').value = '';
    updateCustomUnitModalStatus('尚未開始處理。你可以先手動輸入，也可以直接貼一段原始題目。');
    setCustomModalLoading(false, 'all');
}

function attemptCloseCustomUnitModal() {
    const title = document.getElementById('customUnitTitle').value.trim();
    const content = document.getElementById('customUnitInput').value.trim();

    if (!title && !content) {
        closeCustomUnitModal();
        return;
    }

    if (confirm('目前輸入的內容尚未儲存，確定要關閉嗎？')) {
        closeCustomUnitModal();
    }
}

async function formatCustomUnitWithAI() {
    const titleHint = document.getElementById('customUnitTitle').value.trim();
    const rawInput = document.getElementById('customUnitInput').value.trim();
    if (!rawInput) {
        updateCustomUnitModalStatus('請先貼上題目內容，再使用 AI 格式化。', 'error');
        showToast('請先輸入題目內容', 'error');
        return;
    }

    setCustomModalLoading(true, 'format');
    updateCustomUnitModalStatus('AI 正在整理題目格式，會補齊標題、答案欄位與解析。');

    try {
        const res = await fetch(`${API_BASE}/ai/format-custom-unit`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ rawInput, titleHint })
        });
        const data = await res.json();

        if (!res.ok || !data.unit) {
            throw new Error(data.error || '格式化失敗');
        }

        document.getElementById('customUnitTitle').value = data.unit.title || titleHint;
        document.getElementById('customUnitInput').value = JSON.stringify(data.unit, null, 2);
        updateCustomUnitModalStatus(`格式化完成，共整理出 ${data.unit.questions.length} 題。現在可以直接儲存。`, 'success');
        showToast('AI 已完成格式整理', 'success');
    } catch (error) {
        updateCustomUnitModalStatus(error.message || 'AI 格式化失敗，請稍後再試。', 'error');
        showToast(error.message || 'AI 格式化失敗', 'error');
    } finally {
        setCustomModalLoading(false, 'format');
    }
}

function saveCustomUnitFromModal() {
    try {
        setCustomModalLoading(true, 'save');
        const title = document.getElementById('customUnitTitle').value.trim();
        const rawInput = document.getElementById('customUnitInput').value.trim();
        const parsedUnit = parseCustomUnitPayload(rawInput, title);
        const existingUnits = getCustomUnits();
        const unitRecord = {
            id: `custom-${Date.now()}`,
            title: parsedUnit.title,
            createdAt: new Date().toISOString(),
            questions: parsedUnit.questions
        };

        existingUnits.unshift(unitRecord);
        saveCustomUnits(existingUnits);
        updateCustomUnitModalStatus(`已儲存「${unitRecord.title}」，共 ${unitRecord.questions.length} 題。`, 'success');
        showToast(`已新增自訂單元：${unitRecord.title}`, 'success');
        closeCustomUnitModal();

        if (document.getElementById('homeGradeSelect').value === 'custom') {
            renderHomeUnits('custom');
        }
    } catch (error) {
        updateCustomUnitModalStatus(error.message, 'error');
        showToast(error.message, 'error');
    } finally {
        setCustomModalLoading(false, 'save');
    }
}

function openCustomUnitContextMenu(event, unitId) {
    const menu = document.getElementById('customUnitContextMenu');
    const maxLeft = window.innerWidth - 212;
    const maxTop = window.innerHeight - 104;

    state.customContextUnitId = unitId;
    menu.style.left = `${Math.max(12, Math.min(event.clientX, maxLeft))}px`;
    menu.style.top = `${Math.max(12, Math.min(event.clientY, maxTop))}px`;
    menu.classList.remove('hidden');
}

function hideCustomUnitContextMenu() {
    const menu = document.getElementById('customUnitContextMenu');
    menu.classList.add('hidden');
    state.customContextUnitId = null;
}

function deleteActiveCustomUnit() {
    const unitId = state.customContextUnitId;
    if (!unitId) return;

    const units = getCustomUnits();
    const target = units.find(unit => unit.id === unitId);
    hideCustomUnitContextMenu();
    if (!target) return;

    if (!confirm(`確定要刪除「${target.title}」嗎？此動作無法復原。`)) {
        return;
    }

    saveCustomUnits(units.filter(unit => unit.id !== unitId));
    showToast(`已刪除：${target.title}`, 'success');

    if (document.getElementById('homeGradeSelect').value === 'custom') {
        renderHomeUnits('custom');
    }
}
