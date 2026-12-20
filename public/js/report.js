function saveCurrentTestToHistory() {
    // 如果已經在檢視模式，或者是回顧以前的歷史，就不再重複存檔
    if (state.isReviewing) return;

    let correctCount = 0;
    const categoryStats = {};
    const wrongDetails = [];

    state.questions.forEach((q, idx) => {
        const isCorrect = q.correct && q.correct === state.answers[idx];
        if (isCorrect) correctCount++;

        const cat = q.category || '綜合';
        if (!categoryStats[cat]) categoryStats[cat] = { total: 0, correct: 0 };
        categoryStats[cat].total++;
        if (isCorrect) {
            categoryStats[cat].correct++;
        } else {
            wrongDetails.push({
                question: q.question,
                userAnswer: state.answers[idx] || '未作答',
                correct: q.correct,
                category: cat
            });
        }
    });

    const total = state.questions.length || 1;
    const acc = (correctCount / total) * 100;

    const weaknesses = [];
    const strengths = [];
    let htmlStats = '';

    for (const [cat, stats] of Object.entries(categoryStats)) {
        const catAcc = stats.correct / stats.total;
        const percent = Math.round(catAcc * 100);

        if (catAcc >= 0.8) {
            strengths.push(cat);
        } else {
            weaknesses.push(cat);
        }

        let barColor = percent >= 80 ? 'bg-moss-500' : (percent >= 50 ? 'bg-mustard-500' : 'bg-red-400');
        htmlStats += `
            <div class="flex flex-col gap-2">
                <div class="flex justify-between items-center text-sm">
                    <span class="font-bold text-ink-900">${cat}</span>
                    <span class="font-number text-ink-600">${stats.correct}/${stats.total} (${percent}%)</span>
                </div>
                <div class="w-full bg-surface-200 rounded-full h-2.5 overflow-hidden">
                    <div class="${barColor} h-2.5 rounded-full smooth-transition" style="width: ${percent}%"></div>
                </div>
            </div>
        `;
    }

    if (weaknesses.length === 0) weaknesses.push("無");
    if (strengths.length === 0) strengths.push("無");

    const historyId = Date.now().toString();
    state.currentViewingHistoryId = historyId;

    const record = {
        id: historyId,
        date: new Date().toLocaleString('zh-TW', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
        mode: state.mode,
        unitTitle: state.currentUnitTitle,
        acc: acc.toFixed(1),
        weaknesses: weaknesses,
        strengths: strengths,
        htmlStats: htmlStats,
        suggestions: null,
        questions: [...state.questions],
        answers: [...state.answers],
        wrongDetails: wrongDetails
    };

    saveToHistory(record);
}

async function submitTestAndShowReport() {
    navigate('report');

    let correctCount = 0;
    const categoryStats = {};
    const wrongDetails = [];

    state.questions.forEach((q, idx) => {
        const isCorrect = q.correct && q.correct === state.answers[idx];
        if (isCorrect) correctCount++;

        const cat = q.category || '綜合';
        if (!categoryStats[cat]) categoryStats[cat] = { total: 0, correct: 0 };
        categoryStats[cat].total++;
        if (isCorrect) {
            categoryStats[cat].correct++;
        } else {
            wrongDetails.push({
                question: q.question,
                userAnswer: state.answers[idx] || '未作答',
                correct: q.correct,
                category: cat
            });
        }
    });

    const total = state.questions.length || 1;
    const acc = (correctCount / total) * 100;

    document.getElementById('report-acc').innerHTML = `${acc.toFixed(1)}<span class="text-2xl text-ink-400">%</span>`;
    document.getElementById('btn-review-answers').classList.remove('hidden'); // 剛考完可以直接檢視

    const weaknesses = [];
    const strengths = [];
    const statsContainer = document.getElementById('report-category-stats');
    statsContainer.innerHTML = '';

    for (const [cat, stats] of Object.entries(categoryStats)) {
        const catAcc = stats.correct / stats.total;
        const percent = Math.round(catAcc * 100);

        if (catAcc >= 0.8) {
            strengths.push(cat);
        } else {
            weaknesses.push(cat);
        }

        let barColor = percent >= 80 ? 'bg-moss-500' : (percent >= 50 ? 'bg-mustard-500' : 'bg-red-400');
        statsContainer.innerHTML += `
            <div class="flex flex-col gap-2">
                <div class="flex justify-between items-center text-sm">
                    <span class="font-bold text-ink-900">${cat}</span>
                    <span class="font-number text-ink-600">${stats.correct}/${stats.total} (${percent}%)</span>
                </div>
                <div class="w-full bg-surface-200 rounded-full h-2.5 overflow-hidden">
                    <div class="${barColor} h-2.5 rounded-full smooth-transition" style="width: ${percent}%"></div>
                </div>
            </div>
        `;
    }

    if (weaknesses.length === 0) weaknesses.push("無");
    if (strengths.length === 0) strengths.push("無");

    document.getElementById('report-weak').innerText = weaknesses.join(', ');

    const aiBlock = document.getElementById('report-ai-section');
    const categorySection = document.getElementById('report-category-section');

    const historyId = Date.now().toString();
    state.currentViewingHistoryId = historyId;

    const record = {
        id: historyId,
        date: new Date().toLocaleString('zh-TW', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
        mode: state.mode,
        unitTitle: state.currentUnitTitle,
        acc: acc.toFixed(1),
        weaknesses: weaknesses,
        htmlStats: statsContainer.innerHTML,
        suggestions: null,
        questions: [...state.questions],
        answers: [...state.answers]
    };

    if (state.mode === 'comprehensive') {
        categorySection.classList.remove('hidden');
        aiBlock.classList.remove('hidden');
    } else {
        categorySection.classList.add('hidden');
        aiBlock.classList.add('hidden');
        saveToHistory(record);
        loadHistoryList();
        return;
    }

    document.getElementById('report-suggestions').innerHTML = `
        <div class="flex items-center gap-3 text-slate-600">
            <span class="relative flex h-3 w-3">
                <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-slate-500 opacity-75"></span>
                <span class="relative inline-flex rounded-full h-3 w-3 bg-slate-500"></span>
            </span>
            AI 導師正在為你生成專屬分析報告，請稍候...
        </div>
    `;

    try {
        const res = await fetch(`${API_BASE}/ai/analyze-performance`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                weaknesses: weaknesses,
                strengths: strengths,
                totalAccuracy: acc,
                wrongDetails: wrongDetails
            })
        });
        const data = await res.json();
        if (!res.ok || !data.suggestions) throw new Error('AI report unavailable');
        const parsedSuggestions = marked.parse(data.suggestions);
        document.getElementById('report-suggestions').innerHTML = `<div class="prose prose-slate text-lg text-ink-900 leading-relaxed">${parsedSuggestions}</div>`;
        record.suggestions = parsedSuggestions;
        saveToHistory(record);
        loadHistoryList();
    } catch (e) {
        document.getElementById('report-suggestions').innerHTML = '<p class="text-red-500">無法獲取 AI 建議報告，請確認後端運行狀態。</p>';
        saveToHistory(record);
        loadHistoryList();
    }
}

// --- 歷史紀錄相關函數 ---
function getHistory() {
    const data = localStorage.getItem('mathHistory');
    return data ? JSON.parse(data) : [];
}

function saveToHistory(record) {
    const history = getHistory();
    history.unshift(record); // 最新放前面
    localStorage.setItem('mathHistory', JSON.stringify(history));
}

function clearHistory() {
    if (confirm('確定要清空所有歷史測驗紀錄嗎？此動作無法復原。')) {
        localStorage.removeItem('mathHistory');
        state.currentViewingHistoryId = null;
        loadHistoryList();
    }
}

function loadHistoryList() {
    const history = getHistory();
    const selectEl = document.getElementById('historySelect');
    selectEl.innerHTML = '';

    if (history.length === 0) {
        selectEl.innerHTML = '<option value="">無歷史紀錄</option>';
        selectEl.disabled = true;
        showEmptyReportState();
        return;
    }

    selectEl.disabled = false;

    // 預設顯示最新的一筆，除非有指定
    if (!state.currentViewingHistoryId || !history.find(h => h.id === state.currentViewingHistoryId)) {
        state.currentViewingHistoryId = history[0].id;
    }

    history.forEach(item => {
        const isSelected = item.id === state.currentViewingHistoryId ? 'selected' : '';
        const modeLabel = getModeLabel(item.mode, item.unitTitle);
        const label = `${item.date} - ${modeLabel} (${item.acc}%)`;
        selectEl.innerHTML += `<option value="${item.id}" ${isSelected}>${label}</option>`;
    });

    // 顯示當前選中的紀錄
    const activeRecord = history.find(h => h.id === state.currentViewingHistoryId);
    if (activeRecord) displayReportData(activeRecord);
}

function viewSpecificHistory(id) {
    if (!id) return;
    state.currentViewingHistoryId = id;
    loadHistoryList(); // 重繪列表以更新 active 樣式並顯示資料
}

function displayReportData(data) {
    document.getElementById('report-acc').innerHTML = `${data.acc}<span class="text-2xl text-ink-400">%</span>`;
    document.getElementById('report-weak').innerText = data.weaknesses.join(', ');
    document.getElementById('report-category-stats').innerHTML = data.htmlStats;
    document.getElementById('btn-review-answers').classList.remove('hidden');

    const aiBlock = document.getElementById('report-ai-section');
    const categorySection = document.getElementById('report-category-section');

    if (data.mode === 'comprehensive') {
        categorySection.classList.remove('hidden');
        aiBlock.classList.remove('hidden');
        document.getElementById('report-suggestions').innerHTML = data.suggestions ? `<div class="prose prose-slate text-lg text-ink-900 leading-relaxed">${data.suggestions}</div>` : '無 AI 建議';
    } else {
        categorySection.classList.add('hidden');
        aiBlock.classList.add('hidden');
    }
}

function showEmptyReportState() {
    document.getElementById('report-acc').innerHTML = `--<span class="text-2xl text-ink-400">%</span>`;
    document.getElementById('report-weak').innerText = '--';
    document.getElementById('report-category-section').classList.add('hidden');
    document.getElementById('report-ai-section').classList.add('hidden');
    document.getElementById('btn-review-answers').classList.add('hidden');
}

function reviewHistoryAnswers() {
    const history = getHistory();
    const record = history.find(h => h.id === state.currentViewingHistoryId);
    if (!record) return;

    // 把紀錄的題目與答案載入 state，然後進入檢視模式
    state.questions = record.questions;
    state.answers = record.answers;
    state.mode = record.mode;
    state.currentUnitTitle = record.unitTitle || '';

    navigate('choice');
    document.getElementById('choice-unit-title').innerText = `歷史紀錄：${getModeLabel(record.mode, record.unitTitle)}`;
    enterReviewMode();
}
