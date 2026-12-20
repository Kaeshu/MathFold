import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { after, before, test } from 'node:test';
import { Script } from 'node:vm';
import { createApp } from '../src/app.js';

const servers = [];
let base;
let lastRequest;
const bank = JSON.parse(await readFile(new URL('../data/questions.json', import.meta.url), 'utf8'));

async function listen(handler) {
    const server = createServer(handler);
    servers.push(server);
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    return 'http://127.0.0.1:' + server.address().port;
}

before(async () => {
    // Exercise the SDK over HTTP without loading .env or using a real AI account.
    const mock = await listen(async (req, res) => {
        let body = '';
        for await (const chunk of req) body += chunk;
        lastRequest = JSON.parse(body);
        const unit = {
            title: '範例',
            questions: [{ question: '1+1', options: ['1', '2', '3', '4'], correct: 'b' }]
        };
        const content = lastRequest.messages[0].content.includes('JSON')
            ? '```json\n' + JSON.stringify(unit) + '\n```'
            : 'ok';
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ choices: [{ message: { role: 'assistant', content } }] }));
    });
    base = await listen(createApp({
        apiKey: 'test-only', baseURL: mock + '/v1', model: 'test-model', timeout: 3000, maxRetries: 0
    }));
});

after(async () => {
    await Promise.all(servers.map(server => new Promise(resolve => server.close(resolve))));
});

async function get(path, status = 200) {
    const res = await fetch(base + path);
    assert.equal(res.status, status, path);
    return res;
}

async function post(path, body, status = 200) {
    const res = await fetch(base + '/api/ai/' + path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    });
    assert.equal(res.status, status, path);
    return res.json();
}

test('兩個入口提供相同的主頁，所有本機腳本及 CSS 可載入', async () => {
    const html = await (await get('/')).text();
    assert.equal(html, await (await get('/final.html')).text());
    assert.match(html, /id="view-home"/);
    const scripts = [];
    for (const [, file] of html.matchAll(/(?:src|href)="((?:js|css)\/[^"]+)"/g)) {
        const res = await get('/' + file);
        if (file.endsWith('.js')) scripts.push(await res.text());
        else assert.match(res.headers.get('content-type'), /text\/css/);
    }
    assert.match(scripts.at(-1), /renderHomeUnits/);
    new Script(scripts.join('\n'));
    for (const [, handler] of html.matchAll(/on(?:click|change)="(\w+)\(/g)) {
        assert.ok(scripts.some(js => js.includes('function ' + handler + '(')), handler);
    }
});

test('六個原型的新舊網址都提供相同頁面', async () => {
    const pages = {
        example1: 'choice-v1', example2: 'tutor-v1', example3: 'choice-v2',
        example4: 'tutor-v2', home: 'home', report: 'report'
    };
    for (const [legacy, name] of Object.entries(pages)) {
        const old = await (await get('/' + legacy + '.html')).text();
        assert.equal(old, await (await get('/examples/' + name + '.html')).text());
        assert.match(old, /<title>/);
    }
});

test('靜態服務只公開 public', async () => {
    for (const path of ['/.env', '/server.js', '/src/app.js', '/data/questions.json',
        '/archive/extracted_js.js', '/package.json', '/docs/API_DOCUMENTATION.md', '/tests/app.test.js']) {
        await get(path, 404);
    }
});

test('綜合、單元和 AI 題庫遵守題量與資料來源', async () => {
    const { units } = await (await get('/api/questions')).json();
    assert.deepEqual(Object.keys(units), Object.keys(bank.units));
    for (const [id, questions] of Object.entries(bank.units)) {
        const single = await (await get('/api/questions/units/' + id)).json();
        assert.equal(single.length, Math.min(10, questions.length));
        assert.equal(units[id].length, Math.min(7, questions.length));
        const known = new Set(questions.map(q => JSON.stringify(q)));
        for (const q of [...single, ...units[id]]) assert.ok(known.has(JSON.stringify(q)));
    }
    await get('/api/questions/units/missing', 404);
    assert.deepEqual(await (await get('/api/questions/ai')).json(), bank.aiMode || []);
});

test('解題保留追問內容，分析及設定測試使用同一模型', async () => {
    const history = [{ role: 'assistant', content: '先列式' }];
    const answer = await post('solve-question', { question: '1+1', userThoughts: '加法', history });
    assert.deepEqual(answer, { explanation: 'ok' });
    assert.deepEqual(lastRequest.messages[2], history[0]);
    assert.match(lastRequest.messages.at(-1).content, /加法/);
    const report = await post('analyze-performance', {
        strengths: [], weaknesses: ['分數'], totalAccuracy: 75, wrongDetails: []
    });
    assert.deepEqual(report, { suggestions: 'ok' });
    assert.match(lastRequest.messages[0].content, /分數/);
    const config = await (await get('/api/ai/config')).json();
    assert.equal(config.status, 'connected');
    assert.equal(config.model, 'test-model');
    assert.equal(lastRequest.model, config.model);
    assert.equal(config.apiKeyConfigured, true);
    assert.ok(!('apiKey' in config));
});

test('自訂單元拒絕空白輸入，能解析程式碼區塊及套用指定標題', async () => {
    await post('format-custom-unit', { rawInput: ' ' }, 400);
    const { unit } = await post('format-custom-unit', { rawInput: '1+1', titleHint: '加法' });
    assert.equal(unit.title, '加法');
    assert.equal(unit.questions[0].correct, 'B');
});

test('沒有 AI 金鑰仍可讀取題庫', async () => {
    const local = await listen(createApp({}));
    assert.equal((await fetch(local + '/api/questions')).status, 200);
    assert.equal((await fetch(local + '/api/ai/config')).status, 503);
});
