async function askAITutorInReview() {
    const inputEl = document.getElementById('choice-review-ai-input');
    const resEl = document.getElementById('choice-review-ai-response');
    const val = inputEl.value.trim();
    if (!val) return;

    const q = state.questions[state.currentIndex];
    const qText = `題目：${q.question} \n選項：${q.options.join(', ')} \n正確答案：${q.correct} \n解析：${q.explanation}`;

    resEl.classList.remove('hidden');
    resEl.innerHTML = `<span class="animate-pulse">AI 思考中...</span>`;
    inputEl.value = '';

    try {
        const res = await fetch(`${API_BASE}/ai/solve-question`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ question: qText, userThoughts: val })
        });
        const data = await res.json();

        if (data.explanation) {
            resEl.innerHTML = marked.parse(data.explanation);
        } else if (data.error) {
            resEl.innerHTML = `<span class="text-red-500">API 錯誤：${data.error} (請檢查後端金鑰設定)</span>`;
        } else {
            resEl.innerHTML = '<span class="text-red-500">無法獲取回覆。</span>';
        }
    } catch (e) {
        resEl.innerHTML = '<span class="text-red-500">發生錯誤，請稍後再試。</span>';
    }
}

async function startAIMode() {
    navigate('ai');

    // Reset UI
    document.getElementById('ai-question-text').innerText = '正在尋找題目...';
    document.getElementById('ai-content-area').innerHTML = '<div class="flex h-full items-center justify-center opacity-50 text-ink-600" id="ai-empty-hint">請在左側輸入你的思考過程，AI 導師會給你引導與提示。</div>';
    document.getElementById('ai-input-area').value = '';
    document.getElementById('ai-input-area').disabled = false;
    document.getElementById('ai-status-text').innerHTML = '等待你提交想法...';
    document.getElementById('ai-followup-input').value = '';
    document.getElementById('ai-followup-input').disabled = true;
    document.getElementById('ai-followup-btn').disabled = true;

    // Reset chat history state
    state.aiChatHistory = [];

    try {
        // 如果已經有快取的題目，直接從中選取
        if (state.aiQuestions && state.aiQuestions.length > 0) {
            let nextQ;
            const currentQ = document.getElementById('ai-question-text').innerText;

            // 嘗試選一個跟目前不同的題目
            if (state.aiQuestions.length > 1) {
                do {
                    nextQ = state.aiQuestions[Math.floor(Math.random() * state.aiQuestions.length)];
                } while (nextQ.question === currentQ);
            } else {
                nextQ = state.aiQuestions[0];
            }

            document.getElementById('ai-question-text').innerText = nextQ.question;
        } else {
            const res = await fetch(`${API_BASE}/questions/ai`);
            const data = await res.json();
            if (data && data.length > 0) {
                state.aiQuestions = data;
                const q = data[Math.floor(Math.random() * data.length)];
                document.getElementById('ai-question-text').innerText = q.question;
            } else {
                document.getElementById('ai-question-text').innerText = '目前沒有 AI 題目可供練習。';
            }
        }
    } catch (e) {
        document.getElementById('ai-question-text').innerText = '載入 AI 題目失敗。';
    }
}

// 輔助函數：滾動到底部
function scrollAIChatToBottom() {
    const container = document.getElementById('ai-content-area');
    container.scrollTop = container.scrollHeight;
}

// 輔助函數：加入對話泡泡
function appendAIChatBubble(role, content) {
    const container = document.getElementById('ai-content-area');
    const emptyHint = document.getElementById('ai-empty-hint');
    if (emptyHint) emptyHint.remove();

    const bubbleDiv = document.createElement('div');
    bubbleDiv.className = `flex ${role === 'user' ? 'justify-end' : 'justify-start'} w-full`;

    let innerHTML = '';
    if (role === 'user') {
        innerHTML = `
            <div class="max-w-[80%] bg-clay-500 text-white p-4 rounded-2xl rounded-tr-sm shadow-sm">
                <p class="leading-relaxed whitespace-pre-wrap">${content}</p>
            </div>
        `;
    } else {
        innerHTML = `
            <div class="flex gap-3 max-w-[85%]">
                <div class="w-8 h-8 rounded-full bg-moss-500 flex-shrink-0 flex items-center justify-center text-white shadow-sm mt-1">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></svg>
                </div>
                <div class="bg-white border border-moss-200 text-ink-900 p-5 rounded-2xl rounded-tl-sm shadow-sm prose prose-slate">
                    ${content}
                </div>
            </div>
        `;
    }
    bubbleDiv.innerHTML = innerHTML;
    container.appendChild(bubbleDiv);
    scrollAIChatToBottom();
}

// 輔助函數：加入讀取中的泡泡
function appendAILoadingBubble() {
    const container = document.getElementById('ai-content-area');
    const emptyHint = document.getElementById('ai-empty-hint');
    if (emptyHint) emptyHint.remove();

    const bubbleDiv = document.createElement('div');
    bubbleDiv.id = 'ai-loading-bubble';
    bubbleDiv.className = `flex justify-start w-full`;
    bubbleDiv.innerHTML = `
        <div class="flex gap-3 max-w-[80%]">
            <div class="w-8 h-8 rounded-full bg-moss-500 flex-shrink-0 flex items-center justify-center text-white shadow-sm mt-1">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></svg>
            </div>
            <div class="bg-white border border-moss-200 text-ink-900 px-5 py-4 rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-2">
                <span class="w-2 h-2 bg-moss-400 rounded-full animate-bounce" style="animation-delay: 0ms"></span>
                <span class="w-2 h-2 bg-moss-400 rounded-full animate-bounce" style="animation-delay: 150ms"></span>
                <span class="w-2 h-2 bg-moss-400 rounded-full animate-bounce" style="animation-delay: 300ms"></span>
            </div>
        </div>
    `;
    container.appendChild(bubbleDiv);
    scrollAIChatToBottom();
}

function removeAILoadingBubble() {
    const el = document.getElementById('ai-loading-bubble');
    if (el) el.remove();
}

async function processAIRequest(userMessage) {
    const qText = document.getElementById('ai-question-text').innerText;
    const statusText = document.getElementById('ai-status-text');

    // 啟用右側輸入框
    document.getElementById('ai-followup-input').disabled = false;
    document.getElementById('ai-followup-btn').disabled = false;

    // 禁用左側初始輸入框
    document.getElementById('ai-input-area').disabled = true;

    appendAIChatBubble('user', userMessage);
    appendAILoadingBubble();

    statusText.innerHTML = `
        <span class="relative flex h-2 w-2">
            <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-moss-500 opacity-75"></span>
            <span class="relative inline-flex rounded-full h-2 w-2 bg-moss-500"></span>
        </span>
        為你解析中...`;

    try {
        const res = await fetch(`${API_BASE}/ai/solve-question`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                question: qText,
                userThoughts: userMessage,
                history: state.aiChatHistory // 傳送歷史紀錄
            })
        });
        const data = await res.json();

        removeAILoadingBubble();
        statusText.innerHTML = '解析完成';

        if (data.explanation) {
            appendAIChatBubble('ai', marked.parse(data.explanation));
            // 記錄到本地變數
            state.aiChatHistory.push({ role: 'user', content: userMessage });
            state.aiChatHistory.push({ role: 'assistant', content: data.explanation });
        } else {
            appendAIChatBubble('ai', '<span class="text-red-500">無法獲取解析。</span>');
        }
    } catch (e) {
        removeAILoadingBubble();
        statusText.innerHTML = '解析失敗';
        appendAIChatBubble('ai', '<span class="text-red-500">連線後端 API 發生錯誤。</span>');
    }
}

async function submitAITutor() {
    const val = document.getElementById('ai-input-area').value.trim();
    if (!val) return;
    await processAIRequest(val);
}

async function submitAIFollowUp() {
    const inputEl = document.getElementById('ai-followup-input');
    const val = inputEl.value.trim();
    if (!val) return;
    inputEl.value = '';
    await processAIRequest(val);
}
