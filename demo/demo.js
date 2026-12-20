const app = document.querySelector('#app');
const dialog = document.querySelector('dialog');
const letters = ['A', 'B', 'C', 'D'];
const key = 'mathfold.pages.v1';
let view = 'home';
let quiz;
let tutor;
let reportIndex = 0;
let store = { history: [], units: [] };

const paths = {
    arrow: 'M4 12h16m-7-7 7 7-7 7',
    back: 'M20 12H4m7 7-7-7 7-7',
    next: 'm9 6 6 6-6 6',
    plus: 'M5 12h14M12 5v14',
    close: 'M6 6l12 12M18 6 6 18',
    trash: 'M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15m-9 4v7m4-7v7',
    chart: 'M3 3v18h18M8 16v-4m5 4V6m5 10V9',
    sparkle: 'M10 4Q10 12 2 13Q10 14 10 22Q11 14 19 13Q11 12 10 4ZM19 2v6m-3-3h6',
    clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
    book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    tick: 'm4 12 5 5L20 6',
    pen: 'm4 16 13-13 4 4-13 13-5 1zM14 6l4 4',
    reload: 'M4 10a8 8 0 1 1 1 7M4 4v6h6'
};
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const esc = value => String(value).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[c]);

function readStore() {
    try {
        const saved = JSON.parse(localStorage.getItem(key));
        if (Array.isArray(saved?.history) && Array.isArray(saved?.units)) store = saved;
    } catch {
        temporary();
    }
}

function temporary() {
    document.querySelector('#storage-note').textContent = '無法儲存，變更只保留至關閉或重新整理';
}

function save() {
    try {
        localStorage.setItem(key, JSON.stringify(store));
    } catch {
        temporary();
    }
}

function show(name, html, reset = true) {
    view = name;
    document.querySelectorAll('nav button').forEach(button => {
        if (button.dataset.go === name) button.setAttribute('aria-current', 'page');
        else button.removeAttribute('aria-current');
    });
    app.innerHTML = html;
    if (reset) {
        app.getAnimations().forEach(anim => anim.cancel());
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
            app.animate([{ opacity: .25, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], 230);
        }
        window.scrollTo(0, 0);
        app.focus({ preventScroll: true });
    }
}

function modal(title, html) {
    dialog.innerHTML = `<div class="between"><h2 id="dialog-title">${title}</h2>
        <button data-go="close" class="square" aria-label="關閉">${icon('close')}</button></div>${html}`;
    dialog.showModal();
}

function home() {
    quiz = null;
    const list = (units, type) => units.map((u, i) => `
        <div class="unit">
            <button data-go="${type}" data-id="${i}">
                <span class="index">${type === 'lesson' ? '0' + (i + 1) : icon('pen')}</span>
                <strong>${esc(u.name)}</strong><small>${u.questions.length} 題</small>${icon('next')}
            </button>
            ${type === 'custom' ? `<button data-go="delete" data-id="${i}" class="square" aria-label="刪除${esc(u.name)}">${icon('trash')}</button>` : ''}
        </div>`).join('');
    show('home', `
        <div class="home">
            <section>
                <h1>選擇學習模式</h1>
                <article class="feature panel">
                    <div class="lead">
                        <div class="meta">${icon('clock')} 5 題 <i></i> 約 3 分鐘</div>
                        <h2>綜合能力訓練</h2>
                        <p>從不同單元隨機抽題，<br>做完就能看解析，找出需要加強的地方。</p>
                        <button data-go="mix" class="primary">開始綜合測驗 ${icon('arrow')}</button>
                    </div>
                    <img src="./notebook.svg" alt="" width="360" height="280">
                </article>
                <div class="modes">
                    <button class="panel mode blue" data-go="tutor">
                        <span class="symbol">${icon('sparkle')}</span>
                        <strong>AI 專屬導師</strong>
                        <span>跟著預設提示，一步步解開數學題。</span>
                        <b>體驗引導解題 ${icon('arrow')}</b>
                    </button>
                    <button class="panel mode sage" data-go="reports">
                        <span class="symbol">${icon('chart')}</span>
                        <strong>學習分析報告</strong>
                        <span>查看答題表現，回顧每一題的解法。</span>
                        <b>${store.history.length ? '查看我的報告' : '查看範例報告'} ${icon('arrow')}</b>
                    </button>
                </div>
            </section>
            <section>
                <div class="between"><h2>分單元練習</h2><span class="grade">${icon('book')} 五年級</span></div>
                <div class="panel units">
                    ${list(lessons, 'lesson')}
                    ${list(store.units, 'custom')}
                    <button class="add" data-go="create">${icon('plus')} 新增自訂單元</button>
                </div>
            </section>
        </div>`);
}

function sample(items) {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function start(unit) {
    quiz = { name: unit.name, questions: unit.questions, answers: Array(unit.questions.length).fill(null), index: 0 };
    renderQuiz();
}

const bar = (name, action = 'home', back = '返回首頁') => `<div class="bar">
    <button class="link" data-go="${action}">${icon('back')}${back}</button><h1>${esc(name)}</h1></div>`;

function renderQuiz() {
    const { index, answers, questions, review, name } = quiz;
    const q = questions[index];
    const total = questions.length;
    const last = index === total - 1;
    const done = answers.filter(Boolean).length;
    const number = index + 1;
    const step = review ? number : done;
    const options = q.options.map((option, i) => {
        const letter = letters[i];
        const picked = answers[index] === letter;
        const right = letter === q.correct;
        const state = review ? (right ? 'correct' : picked ? 'wrong' : '') : picked ? 'chosen' : '';
        return `<button class="option ${state}" data-go="answer" data-id="${i}" aria-pressed="${picked}" ${review ? 'disabled' : ''}>
            <b>${letter}</b><span>${esc(option)}</span>${review && right ? icon('tick') : review && picked ? icon('close') : ''}
        </button>`;
    }).join('');
    show('quiz', bar(name, review ? 'reports' : 'home', review ? '返回報告' : '返回首頁') + `
        <div class="split">
            <aside class="panel">
                <div class="between"><h2>${review ? '逐題檢討' : '作答進度'}</h2><b>${step} / ${total}</b></div>
                <progress max="${total}" value="${step}" aria-label="進度"></progress>
                <div class="grid">${questions.map((item, i) => `<button data-go="jump" data-id="${i}"
                    class="${review ? item.correct === answers[i] ? 'pass' : 'fail' : answers[i] ? 'filled' : ''}"
                    ${index === i ? 'aria-current="step"' : ''}>${i + 1}</button>`).join('')}</div>
                <p class="shortcut">${review ? '點選題號查看每題的解析。' : '按 A–D 選答案，按 Enter 繼續。'}</p>
            </aside>
            <section class="panel paper">
                <div class="meta">Q${number} <i></i> ${esc(q.category)}</div>
                <h2>${esc(q.question)}</h2><div class="options">${options}</div>
                ${review ? `<div class="feedback"><strong>你的答案 ${answers[index]}　正解 ${q.correct}</strong><p>${esc(q.explanation)}</p></div>` : ''}
                <div class="between actions">
                    <button class="link" data-go="prev" ${index ? '' : 'disabled'}>${icon('back')} 上一題</button>
                    <button class="primary" data-go="next">${last ? review ? '查看報告' : '交卷看解析' : '下一題'} ${icon('arrow')}</button>
                </div>
                <div id="notice" role="status"></div>
            </section>
        </div>`, view !== 'quiz');
}

function answer(i) {
    if (quiz.review) return;
    quiz.answers[quiz.index] = letters[i];
    renderQuiz();
}

function next() {
    if (quiz.index < quiz.questions.length - 1) return jump(quiz.index + 1);
    if (quiz.review) return reports();
    const missing = quiz.answers.indexOf(null);
    if (missing !== -1) {
        jump(missing);
        document.querySelector('#notice').textContent = '請先完成第 ' + (missing + 1) + ' 題，再交卷。';
        return;
    }
    const { name, questions, answers } = quiz;
    store.history.unshift({ name, questions, answers, time: Date.now() });
    store.history.length = Math.min(store.history.length, 20);
    save();
    reportIndex = 0;
    review();
}

function jump(index) {
    if (index < 0 || index >= quiz.questions.length) return;
    quiz.index = index;
    renderQuiz();
    document.querySelector('.paper').scrollIntoView({ block: 'nearest' });
}

const example = {
    name: '綜合能力訓練',
    questions: [0, 2, 3, 5, 6].map(i => lessons[i].questions[0]),
    answers: ['B', 'C', 'C', 'D', 'C']
};

const current = () => store.history[reportIndex] || example;

function review() {
    quiz = { ...current(), index: 0, review: true };
    renderQuiz();
    window.scrollTo(0, 0);
}

function reports() {
    const record = current();
    const { name, questions, answers } = record;
    const demo = record === example;
    const right = questions.filter((q, i) => q.correct === answers[i]).length;
    const score = Math.round(100 * right / questions.length);
    const wrong = questions.filter((q, i) => q.correct !== answers[i]);
    const date = t => new Date(t).toLocaleString('zh-TW', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    const selector = store.history.map((item, i) => `<option value="${i}" ${i === reportIndex ? 'selected' : ''}>${date(item.time)} · ${esc(item.name)}</option>`).join('');
    show('reports', bar('學習分析報告') + `<div class="split">
        <aside class="panel">
            <h2>${demo ? '範例報告' : '最近的測驗'}</h2>
            ${demo ? '<p>這是示範資料。完成一次練習，就能看到自己的成績。</p>' :
                `<select aria-label="選擇測驗紀錄" id="records">${selector}</select>
                <p>最多保留最近 20 次測驗。</p>
                <button data-go="clear" class="link">${icon('trash')} 清空紀錄</button>`}
            <button data-go="mix" class="primary">開始綜合測驗 ${icon('arrow')}</button>
        </aside>
        <section class="panel paper">
            <div class="summary">
                <div class="ring" style="--score:${score}%"><strong>${score}%</strong></div>
                <div><h2>${esc(name)}</h2><p>共 ${questions.length} 題，答對 ${right} 題</p></div>
            </div>
            <div class="feedback"><strong>練習建議</strong>
                <p>${wrong.length ? `先複習「${esc(wrong[0].category)}」。${esc(wrong[0].explanation)}` : '全部答對了！試著把解法說給別人聽，再挑戰其他單元。'}</p>
            </div>
            <h3>逐題表現</h3>
            ${questions.map((q, i) => `<button class="result" data-go="inspect" data-id="${i}">
                <b>Q${i + 1}</b><span>${esc(q.category)}</span>
                ${q.correct === answers[i] ? '<em>答對</em>' : '<em class="miss">答錯</em>'}${icon('next')}</button>`).join('')}
            <div class="actions between"><button data-go="repeat" class="link">${icon('reload')} 再練一次</button>
            <button class="primary" data-go="review">查看解析 ${icon('arrow')}</button></div>
        </section></div>`);
}

function tutorLesson(index = 0) {
    const lesson = tutorials[index];
    tutor = { index, lesson };
    show('tutor', bar('AI 專屬導師') + `<div class="split tutor">
        <aside class="panel"><h2>選擇例題</h2>
            ${tutorials.map((item, i) => `<button class="topic" data-go="topic" data-id="${i}" aria-pressed="${index === i}">${item.title}${icon('next')}</button>`).join('')}
            <p>體驗版使用預設提示與數值判斷，沒有連接 AI 服務。</p>
        </aside>
        <section class="panel paper">
            <div class="meta">${icon('sparkle')} 引導解題 <i></i> 預設示範</div>
            <h2>${lesson.question}</h2>
            <div id="thread" role="log" aria-label="解題對話"><p>想先試著回答，還是需要一點提示？</p></div>
            <div class="prompts">
                <button data-go="hint">給我提示</button>
                <button data-go="why">${lesson.follow}</button>
                <button data-go="steps">完整解法</button>
            </div>
            <form id="try">
                <input type="text" inputmode="decimal" aria-label="你的數值答案" placeholder="輸入答案（${lesson.unit}）" maxlength="16" required>
                <button class="primary">確認答案</button>
            </form>
            <button data-go="more" class="link">換一題 ${icon('arrow')}</button>
        </section></div>`);
}

function reply(message, text) {
    const thread = document.querySelector('#thread');
    thread.insertAdjacentHTML('beforeend', `<p class="mine">${esc(message)}</p><p>${esc(text)}</p>`);
    thread.scrollTop = thread.scrollHeight;
}

function createUnit() {
    modal('新增自訂單元', `
        <form id="create">
            <label>單元名稱<input name="title" maxlength="28" placeholder="例如：分數練習" required></label>
            <div class="between"><label for="payload">題目 JSON</label><button type="button" data-go="example" class="link">帶入範例</button></div>
            <textarea id="payload" name="payload" maxlength="12000" rows="8" placeholder="可先帶入範例，再改成自己的題目。" required></textarea>
            <p>支援 1–10 道四選一題，可貼上題目陣列或含 questions 的物件。正解請填 A–D。</p>
            <div id="error" role="alert"></div>
            <div class="actions between"><button type="button" class="link" data-go="close">取消</button>
                <button class="primary">儲存並練習 ${icon('arrow')}</button></div>
        </form>`);
}

function parseUnit(form) {
    let input;
    try {
        input = JSON.parse(form.elements.payload.value);
    } catch {
        throw Error('JSON 格式有誤。可按「帶入範例」查看格式。');
    }
    const name = form.elements.title.value.trim();
    const items = Array.isArray(input) ? input : input?.questions;
    if (!name) throw Error('請填寫單元名稱。');
    if (!Array.isArray(items) || !items.length || items.length > 10) throw Error('每個單元需有 1–10 道題目。');
    const str = s => typeof s === 'string' ? s.trim() : '';
    const questions = items.map((q, i) => {
        const question = str(q?.question);
        const options = Array.isArray(q?.options) ? q.options.map(str) : [];
        const correct = str(q?.correct).toUpperCase();
        if (!question || options.length !== 4 || options.some(s => !s) ||
            new Set(options).size !== 4 || !letters.includes(correct)) {
            throw Error(`請檢查第 ${i + 1} 題。需要題幹、四個不同的文字選項與 A–D 正解。`);
        }
        return { question, options, correct, category: str(q.category) || name,
            explanation: str(q.explanation) || '這題沒有提供詳細解析。' };
    });
    return { name, questions };
}

document.addEventListener('submit', e => {
    e.preventDefault();
    const form = e.target;
    if (form.id === 'create') {
        try {
            const unit = parseUnit(form);
            store.units.unshift(unit);
            save();
            dialog.close();
            start(unit);
        } catch (error) {
            dialog.querySelector('#error').textContent = error.message;
        }
    } else if (form.id === 'try') {
        const field = form.querySelector('input');
        const value = field.value.trim().normalize('NFKC');
        const q = tutor.lesson;
        if (!/^\d+(?:\.\d+)?$/.test(value)) {
            reply(value, '請只填入數字，例如 5 或 2.5，不需要寫單位。');
        } else {
            reply(value + ' ' + q.unit, Number(value) === q.answer ? '答對了！' + q.steps : '再試一次。' + q.hint);
        }
        field.value = '';
        field.focus();
    }
});

app.addEventListener('change', e => {
    if (e.target.id === 'records') {
        reportIndex = Number(e.target.value);
        reports();
    }
});

function navigate(action, i, button) {
    switch (action) {
        case 'home': return home();
        case 'mix':
            return start({ name: '綜合能力訓練', questions: sample(lessons).slice(0, 5).map(u => sample(u.questions)[0]) });
        case 'lesson': return start(lessons[i]);
        case 'custom': return start(store.units[i]);
        case 'answer': return answer(i);
        case 'jump': return jump(i);
        case 'prev': return jump(quiz.index - 1);
        case 'next': return next();
        case 'reports': return reports();
        case 'review': return review();
        case 'inspect': review(); return jump(i);
        case 'repeat': return start(current());
        case 'tutor': return tutorLesson();
        case 'topic': return tutorLesson(i);
        case 'more': return tutorLesson((tutor.index + 1) % tutorials.length);
        case 'hint':
        case 'why':
        case 'steps': return reply(button.textContent, tutor.lesson[action]);
        case 'close': return dialog.close();
        case 'create': return createUnit();
        case 'example': {
            const fields = dialog.querySelector('form').elements;
            if (fields.payload.value && !confirm('要用範例取代目前的題目內容嗎？')) return;
            fields.title.value ||= '面積小測驗';
            fields.payload.value = JSON.stringify(lessons[5].questions, null, 2);
            return;
        }
        case 'delete':
            if (confirm('刪除「' + store.units[i].name + '」？已完成的測驗紀錄會保留。')) {
                store.units.splice(i, 1);
                save();
                home();
            }
            return;
        case 'clear':
            if (confirm('清空體驗版的全部測驗紀錄？此操作無法復原。')) {
                store.history = [];
                reportIndex = 0;
                save();
                reports();
            }
            return;
        case 'help':
            return modal('體驗說明', `<h3>練習與檢討</h3>
                <p>綜合測驗隨機抽 5 題，單元練習每組 2 題。用 A–D 或點選作答，交卷後可逐題看解析。</p>
                <h3>AI 導師示範</h3><p>選擇例題、輸入數字或點選追問。這裡提供預先寫好的解法與提示，不會傳送資料給模型。</p>
                <h3>你的練習紀錄</h3><p>自訂單元及最近 20 次成績儲存在目前的瀏覽器，與完整版分開。報告中的建議由答錯的題目產生。</p>
                <button class="primary" data-go="close">知道了</button>`);
    }
}

document.addEventListener('click', e => {
    const button = e.target.closest('button[data-go]');
    if (!button) return;
    const action = button.dataset.go;
    if (view === 'quiz' && !quiz.review && ['home', 'tutor', 'reports'].includes(action) &&
        quiz.answers.some(Boolean) && !confirm('離開後，這次未交卷的答案將不會保留。確定離開？')) return;
    navigate(action, Number(button.dataset.id), button);
});

document.addEventListener('keydown', e => {
    if (view !== 'quiz' || dialog.open || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
    const i = letters.indexOf(e.key.toUpperCase());
    if (i >= 0) {
        e.preventDefault();
        answer(i);
    } else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') {
        e.preventDefault();
        next();
    }
});

readStore();
home();
