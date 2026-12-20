// ============================
// Keyboard Shortcuts Logic
// ============================
document.addEventListener('keydown', (e) => {
    // 如果不在選擇題模式，或是正在檢視解析，或是正在輸入文字，則忽略快捷鍵
    if (document.getElementById('view-choice').classList.contains('active') === false) return;
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    const key = e.key.toUpperCase();

    if (state.isReviewing) {
        // 檢視解析模式下，支援 Enter 下一題，但不能選擇選項
        if (key === 'ENTER') {
            e.preventDefault();
            if (state.currentIndex < state.questions.length - 1) {
                nextChoiceQuestion();
            } else {
                navigate('report');
                loadHistoryList(); // 如果是看完解析回去，重整歷史清單
            }
        }
        return;
    }

    // 正常作答模式
    if (['A', 'B', 'C', 'D'].includes(key)) {
        e.preventDefault();
        // 檢查該選項是否存在
        const q = state.questions[state.currentIndex];
        const optIndex = ['A', 'B', 'C', 'D'].indexOf(key);
        if (optIndex < q.options.length) {
            handleChoiceSelect(key);
        }
    } else if (key === 'ENTER') {
        e.preventDefault();
        const btnNext = document.getElementById('choice-btn-next');
        if (btnNext) btnNext.click();
    }
});

// 綁定輸入框 Enter 事件
document.getElementById('ai-followup-input').addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
        e.preventDefault();
        submitAIFollowUp();
    }
});

document.addEventListener('click', function (event) {
    if (!event.target.closest('#customUnitContextMenu') && !event.target.closest('[data-custom-unit-card="true"]')) {
        hideCustomUnitContextMenu();
    }
});

document.addEventListener('scroll', hideCustomUnitContextMenu, true);
window.addEventListener('resize', hideCustomUnitContextMenu);

document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;

    if (!document.getElementById('customUnitModal').classList.contains('hidden')) {
        event.preventDefault();
        attemptCloseCustomUnitModal();
        return;
    }

    hideCustomUnitContextMenu();
});

// Initialize Home
renderHomeUnits(document.getElementById('homeGradeSelect').value);
