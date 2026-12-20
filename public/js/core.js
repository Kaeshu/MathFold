const API_BASE = location.protocol === 'file:' ? 'http://localhost:3000/api' : '/api';
const CUSTOM_UNITS_STORAGE_KEY = 'mathCustomUnitsV1';
const OFFICIAL_GRADE = '5';
const OFFICIAL_UNIT_QUESTION_COUNT = 10;
const OFFICIAL_UNIT_TITLES = ['整數四則運算', '因數與倍數', '分數與小數', '幾何圖形與面積', '時間與重量計算', '代數與方程式', '統計與機率'];

const state = {
    questions: [],
    currentIndex: 0,
    answers: [], // 儲存使用者的答案
    mode: null,
    aiQuestions: [],
    isReviewing: false, // 是否在檢視解析狀態
    currentViewingHistoryId: null, // 當前正在檢視的歷史紀錄 ID
    currentUnitTitle: '',
    customContextUnitId: null,
    toastTimer: null,
    aiChatHistory: []
};

function showToast(message, tone = 'default') {
    const toast = document.getElementById('appToast');
    const toneClasses = {
        default: 'border-surface-200 bg-white text-ink-900',
        success: 'border-moss-200 bg-moss-50 text-moss-600',
        error: 'border-red-200 bg-red-50 text-red-500'
    };

    toast.className = `fixed left-1/2 top-6 z-[1200] -translate-x-1/2 rounded-2xl px-4 py-3 shadow-float text-sm font-medium ${toneClasses[tone] || toneClasses.default}`;
    toast.textContent = message;
    toast.classList.remove('hidden');

    if (state.toastTimer) clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
        toast.classList.add('hidden');
    }, 2600);
}

function escapeHtml(value = '') {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function shuffleArray(list = []) {
    return [...list].sort(() => 0.5 - Math.random());
}

function getModeLabel(mode, unitTitle = '') {
    if (mode === 'comprehensive') return '綜合測驗';
    if (unitTitle) return unitTitle;
    return '單元練習';
}

// 導航邏輯
function navigate(viewId) {
    const currentActive = document.querySelector('.view-section.active');

    if (currentActive && currentActive.id !== `view-${viewId}`) {
        currentActive.classList.add('fade-out');

        setTimeout(() => {
            // 徹底隱藏舊視圖
            currentActive.classList.remove('active', 'fade-out');
            showNewView(viewId);
        }, 250);
    } else if (!currentActive) {
        showNewView(viewId);
    }
}

function showNewView(viewId) {
    // 確保所有其他視圖都是隱藏狀態
    document.querySelectorAll('.view-section').forEach(el => {
        if(el.id !== `view-${viewId}`) {
            el.classList.remove('active', 'fade-out');
        }
    });

    const nextView = document.getElementById(`view-${viewId}`);
    nextView.classList.add('active');
    window.scrollTo(0, 0);

    // 當返回首頁時，重置所有測驗與對話狀態
    if (viewId === 'home') {
        state.questions = [];
        state.currentIndex = 0;
        state.answers = [];
        state.mode = null;
        state.isReviewing = false;
        state.currentViewingHistoryId = null;
        state.currentUnitTitle = '';
        state.customContextUnitId = null;
        state.aiChatHistory = []; // 清除對話紀錄
    }

    // 當直接從首頁點擊進入報告頁面時，載入歷史紀錄
    if (viewId === 'report' && state.mode === null) {
        loadHistoryList();
    }
}
