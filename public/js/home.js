async function fetchUnitsFromAPI() {
    try {
        const response = await fetch(`${API_BASE}/questions`);
        if (!response.ok) throw new Error('API fetch failed');
        const data = await response.json();

        if (data && data.units) {
            const unitKeys = Object.keys(data.units);
            return unitKeys.map((key, index) => ({
                id: index + 1,
                unitKey: key,
                title: OFFICIAL_UNIT_TITLES[index % OFFICIAL_UNIT_TITLES.length] + (index >= OFFICIAL_UNIT_TITLES.length ? ` (進階 ${index + 1})` : ''),
                questions: OFFICIAL_UNIT_QUESTION_COUNT
            }));
        }
        return [];
    } catch (error) {
        console.warn("無法取得單元資料", error);
        return [];
    }
}

function createUnitCard({ orderLabel, title, questionCount, badgeLabel, badgeClasses = '', onClick, onContextMenu, unitId }) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'w-full p-4 rounded-2xl border border-transparent hover:border-surface-200 hover:bg-surface-100 smooth-transition flex items-center justify-between gap-4 text-left group';
    button.addEventListener('click', onClick);

    if (onContextMenu && unitId) {
        button.dataset.customUnitCard = 'true';
        button.dataset.customUnitId = unitId;
        button.addEventListener('contextmenu', event => {
            event.preventDefault();
            onContextMenu(event, unitId);
        });
    }

    const badgeHtml = badgeLabel
        ? `<span class="inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide ${badgeClasses}">${escapeHtml(badgeLabel)}</span>`
        : '';

    button.innerHTML = `
        <div class="flex items-center gap-4 min-w-0">
            <div class="w-10 h-10 rounded-xl bg-surface-200 text-ink-600 font-number font-bold flex items-center justify-center group-hover:bg-clay-100 group-hover:text-clay-600 smooth-transition flex-shrink-0">${escapeHtml(orderLabel)}</div>
            <div class="min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                    <h4 class="font-bold text-ink-900 truncate">${escapeHtml(title)}</h4>
                    ${badgeHtml}
                </div>
                <p class="text-xs text-ink-400 font-number mt-0.5">${questionCount} questions</p>
            </div>
        </div>
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" class="text-surface-300 group-hover:text-clay-500 smooth-transition flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
    `;

    return button;
}

function createCustomWorkspaceBanner(customUnits) {
    const banner = document.createElement('div');
    banner.className = 'rounded-[1.75rem] border border-clay-500/15 bg-clay-100/70 p-5 mb-3';
    banner.innerHTML = `
        <div class="flex items-start justify-between gap-4">
            <div>
                <p class="text-xs font-bold tracking-[0.24em] text-clay-600 uppercase mb-2">Custom Lab</p>
                <h4 class="text-lg font-bold text-ink-900 mb-2">建立你自己的練習單元</h4>
                <p class="text-sm text-ink-600 leading-relaxed">目前已有 ${customUnits.length} 個自訂單元。點擊下方加號可新增，對單元卡片按右鍵可刪除。</p>
            </div>
            <div class="hidden sm:flex w-12 h-12 rounded-2xl bg-white/90 border border-clay-500/10 text-clay-600 items-center justify-center shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>
            </div>
        </div>
    `;
    return banner;
}

function createAddCustomUnitCard() {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'w-full rounded-[1.75rem] border border-dashed border-clay-500/35 bg-clay-100/30 px-5 py-6 text-left hover:bg-clay-100/60 hover:border-clay-500/60 smooth-transition group';
    button.innerHTML = `
        <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-2xl bg-white text-clay-600 border border-clay-500/10 flex items-center justify-center shadow-sm group-hover:scale-105 smooth-transition">
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>
            </div>
            <div>
                <h4 class="font-bold text-ink-900 mb-1">新增自訂單元</h4>
                <p class="text-sm text-ink-600 leading-relaxed">貼上原始題目、使用 AI 格式化，或直接輸入 JSON 題庫格式。</p>
            </div>
        </div>
    `;
    button.addEventListener('click', openCustomUnitModal);
    return button;
}

function renderUnavailableGradeState(container, grade) {
    container.innerHTML = `
        <div class="absolute inset-x-0 top-0 flex flex-col items-center text-center px-8 pt-10">
            <div class="w-16 h-16 rounded-2xl bg-surface-200 text-ink-400 flex items-center justify-center mb-4 shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            </div>
            <h4 class="font-bold text-ink-900 mb-2">${grade}年級題庫準備中</h4>
            <p class="text-sm text-ink-600 leading-relaxed">目前官方題庫先開放五年級。你也可以切換到「自訂單元」自行建立題目。</p>
        </div>
    `;
}

function renderCustomUnits(container) {
    const customUnits = getCustomUnits();
    container.innerHTML = '';
    container.classList.remove('justify-center');

    container.appendChild(createCustomWorkspaceBanner(customUnits));

    if (customUnits.length === 0) {
        const emptyBlock = document.createElement('div');
        emptyBlock.className = 'rounded-[1.75rem] border border-surface-200 bg-surface-50 px-5 py-7 text-center';
        emptyBlock.innerHTML = `
            <div class="w-14 h-14 rounded-2xl bg-white border border-surface-200 text-ink-400 flex items-center justify-center mx-auto mb-4 shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>
            </div>
            <h4 class="font-bold text-ink-900 mb-2">還沒有自訂題庫</h4>
            <p class="text-sm text-ink-600 leading-relaxed">先建立第一個自訂單元，之後就能直接在這裡進入練習。</p>
        `;
        container.appendChild(emptyBlock);
    } else {
        customUnits.forEach((unit, index) => {
            container.appendChild(createUnitCard({
                orderLabel: `${index + 1}`,
                title: unit.title,
                questionCount: unit.questions.length,
                badgeLabel: '自訂',
                badgeClasses: 'bg-clay-500/10 text-clay-600',
                unitId: unit.id,
                onClick: () => startCustomUnitMode(unit.id),
                onContextMenu: openCustomUnitContextMenu
            }));
        });
    }

    container.appendChild(createAddCustomUnitCard());
}

async function renderHomeUnits(grade) {
    const container = document.getElementById('homeUnitListContainer');
    hideCustomUnitContextMenu();
    container.innerHTML = `<div class="absolute inset-0 flex items-center justify-center"><div class="animate-spin rounded-full h-8 w-8 border-b-2 border-clay-500"></div></div>`;

    if (grade === 'custom') {
        renderCustomUnits(container);
        return;
    }

    if (grade !== OFFICIAL_GRADE) {
        renderUnavailableGradeState(container, grade);
        return;
    }

    const units = await fetchUnitsFromAPI();
    container.innerHTML = '';

    if (units.length === 0) {
        renderUnavailableGradeState(container, grade);
        return;
    }

    units.forEach(unit => {
        container.appendChild(createUnitCard({
            orderLabel: `${unit.id}`,
            title: unit.title,
            questionCount: unit.questions,
            onClick: () => startUnitMode(unit.unitKey, unit.title)
        }));
    });
}
