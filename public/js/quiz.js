async function startComprehensiveMode() {
    state.mode = 'comprehensive';
    state.currentUnitTitle = '綜合測驗';
    navigate('choice');
    document.getElementById('choice-unit-title').innerText = '綜合測驗';
    document.getElementById('choice-question-text').innerText = '載入題目中...';
    document.getElementById('choice-options').innerHTML = '';
    document.getElementById('choice-review-section').classList.add('hidden');

    try {
        const res = await fetch(`${API_BASE}/questions`);
        const data = await res.json();
        state.questions = [];
        // 從每個單元中取出題目 (後端返回的即為各單元抽取的結果)
        Object.values(data.units || {}).forEach(arr => {
            state.questions = state.questions.concat(arr);
        });

        // 為了不讓題目過長，限制最多 20 題，或者保留所有
        // 這裡我們保留從每個單元拿到的題目總數 (打亂順序)
        state.questions = state.questions.sort(() => 0.5 - Math.random());
        initChoiceSession();
    } catch (e) {
        document.getElementById('choice-question-text').innerText = '無法載入題目，請確認後端運行中。';
    }
}

async function startUnitMode(unitId, unitTitle) {
    state.mode = 'unit';
    state.currentUnitTitle = unitTitle;
    navigate('choice');
    document.getElementById('choice-unit-title').innerText = unitTitle;
    document.getElementById('choice-question-text').innerText = '載入題目中...';
    document.getElementById('choice-options').innerHTML = '';
    document.getElementById('choice-review-section').classList.add('hidden');

    try {
        const res = await fetch(`${API_BASE}/questions/units/${unitId}`);
        state.questions = await res.json();
        initChoiceSession();
    } catch (e) {
        document.getElementById('choice-question-text').innerText = '無法載入題目。';
    }
}

function startCustomUnitMode(unitId) {
    const unit = getCustomUnits().find(item => item.id === unitId);
    if (!unit) {
        showToast('找不到這個自訂單元，可能已被刪除。', 'error');
        renderHomeUnits('custom');
        return;
    }

    state.mode = 'custom-unit';
    state.currentUnitTitle = unit.title;
    navigate('choice');
    document.getElementById('choice-unit-title').innerText = unit.title;
    document.getElementById('choice-question-text').innerText = '載入題目中...';
    document.getElementById('choice-options').innerHTML = '';
    document.getElementById('choice-review-section').classList.add('hidden');

    state.questions = shuffleArray(unit.questions);
    initChoiceSession();
}

function initChoiceSession() {
    state.currentIndex = 0;
    state.isReviewing = false;
    state.answers = new Array(state.questions.length).fill(null);
    renderChoiceQuestion();
    renderChoiceGrid();
}

function enterReviewMode() {
    state.isReviewing = true;
    state.currentIndex = 0;
    renderChoiceQuestion();
    renderChoiceGrid();
}

function renderChoiceQuestion() {
    if (!state.questions || state.questions.length === 0) return;
    const q = state.questions[state.currentIndex];

    document.getElementById('choice-q-num').innerText = `Q${state.currentIndex + 1}`;
    document.getElementById('choice-question-text').innerText = q.question;

    const labels = ['A', 'B', 'C', 'D'];
    let html = '';
    q.options.forEach((opt, idx) => {
        const isSelected = state.answers[state.currentIndex] === labels[idx];
        const isCorrectAns = q.correct === labels[idx];

        let optionClasses = "w-full p-5 border-2 bg-white rounded-2xl flex items-center gap-5 smooth-transition ";
        let letterClasses = "w-10 h-10 rounded-xl flex items-center justify-center font-number font-bold text-lg smooth-transition ";

        if (state.isReviewing) {
            if (isCorrectAns) {
                optionClasses += "border-moss-500 bg-moss-50";
                letterClasses += "bg-moss-500 text-white";
            } else if (isSelected && !isCorrectAns) {
                optionClasses += "border-red-400 bg-red-50";
                letterClasses += "bg-red-400 text-white";
            } else {
                optionClasses += "border-surface-200 opacity-50";
                letterClasses += "bg-surface-100 text-ink-600";
            }
        } else {
            optionClasses += isSelected ? "border-clay-500 bg-clay-100/50 shadow-soft" : "border-surface-200 hover:border-clay-500/30 hover:shadow-soft hover:-translate-y-1 cursor-pointer";
            letterClasses += isSelected ? "bg-clay-500 text-white" : "bg-surface-100 text-ink-600 group-hover:bg-clay-100";
        }

        html += `
            <label class="block group relative">
                <input type="radio" name="answer" value="${labels[idx]}" class="peer sr-only" ${isSelected ? 'checked' : ''} ${state.isReviewing ? 'disabled' : ''} onchange="handleChoiceSelect('${labels[idx]}')">
                <div class="${optionClasses}">
                    <div class="${letterClasses}">
                        ${labels[idx]}
                    </div>
                    <span class="text-xl font-number text-ink-900 font-medium">${escapeHtml(opt)}</span>
                </div>
            </label>
        `;
    });
    document.getElementById('choice-options').innerHTML = html;

    // 處理檢視解析模式的 UI 顯示
    const reviewSection = document.getElementById('choice-review-section');
    if (state.isReviewing) {
        reviewSection.classList.remove('hidden');
        reviewSection.classList.add('flex');
        document.getElementById('choice-review-explanation').innerHTML = q.explanation ? marked.parse(q.explanation) : "無詳細解析。";
        document.getElementById('choice-review-ai-response').classList.add('hidden');
        document.getElementById('choice-review-ai-input').value = '';
    } else {
        reviewSection.classList.add('hidden');
        reviewSection.classList.remove('flex');
    }

    // Update Progress Text/Bar
    const total = state.questions.length;
    const current = state.currentIndex + 1;
    document.getElementById('choice-progress-text').innerText = state.isReviewing ? `檢視進度 ${current}/${total}` : `進度 ${current}/${total}`;
    document.getElementById('choice-progress-bar').style.width = `${(current / total) * 100}%`;

    // Update Buttons
    document.getElementById('choice-btn-prev').style.visibility = state.currentIndex > 0 ? 'visible' : 'hidden';

    const nextBtn = document.getElementById('choice-btn-next');
    if (state.currentIndex === total - 1) {
        if (state.isReviewing) {
            nextBtn.innerHTML = `查看最終報告 <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`;
            nextBtn.onclick = submitTestAndShowReport;
        } else {
            nextBtn.innerHTML = `交卷並看解析 <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`;
            nextBtn.onclick = checkAndEnterReview;
        }
    } else {
        nextBtn.innerHTML = `下一題 <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`;
        nextBtn.onclick = nextChoiceQuestion;
    }
}

function checkAndEnterReview() {
    const unanswered = state.answers.findIndex(a => a === null);
    if(unanswered !== -1) {
        alert(`請先完成所有題目！第 ${unanswered + 1} 題尚未作答。`);
        jumpToChoiceQuestion(unanswered);
        return;
    }
    saveCurrentTestToHistory();
    enterReviewMode();
}

function renderChoiceGrid() {
    const grid = document.getElementById('choice-progress-grid');
    grid.innerHTML = '';
    state.questions.forEach((q, idx) => {
        const isCurrent = idx === state.currentIndex;
        const isAnswered = state.answers[idx] !== null;
        const isCorrect = q.correct === state.answers[idx];

        let classes = "w-full aspect-square rounded-xl flex items-center justify-center text-sm font-number cursor-pointer smooth-transition ";

        if (state.isReviewing) {
            if (isCurrent) classes += "ring-4 ring-clay-100 border-2 border-clay-500 ";
            if (isCorrect) classes += "bg-moss-500 text-white font-bold";
            else classes += "bg-red-400 text-white font-bold";
        } else {
            if (isCurrent) {
                classes += "bg-surface-50 border-2 border-clay-500 text-clay-600 font-bold ring-4 ring-clay-100";
            } else if (isAnswered) {
                classes += "bg-clay-500 text-white font-medium";
            } else {
                classes += "bg-surface-200 text-ink-600 font-medium";
            }
        }

        grid.innerHTML += `<div onclick="jumpToChoiceQuestion(${idx})" class="${classes}">${idx + 1}</div>`;
    });
}

function handleChoiceSelect(val) {
    if(state.isReviewing) return;
    state.answers[state.currentIndex] = val;
    renderChoiceQuestion(); // 強制馬上重新渲染選項樣式
    renderChoiceGrid();
}

function prevChoiceQuestion() {
    if (state.currentIndex > 0) {
        state.currentIndex--;
        renderChoiceQuestion();
        renderChoiceGrid();
    }
}

function nextChoiceQuestion() {
    if (state.currentIndex < state.questions.length - 1) {
        state.currentIndex++;
        renderChoiceQuestion();
        renderChoiceGrid();
    }
}

function jumpToChoiceQuestion(idx) {
    state.currentIndex = idx;
    renderChoiceQuestion();
    renderChoiceGrid();
}
