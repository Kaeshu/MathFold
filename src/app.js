import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'node:url';
import questions from './routes/questions.js';
import { createAiRouter } from './routes/ai.js';

const publicDir = fileURLToPath(new URL('../public/', import.meta.url));
const legacyPages = {
    'example1.html': 'choice-v1.html',
    'example2.html': 'tutor-v1.html',
    'example3.html': 'choice-v2.html',
    'example4.html': 'tutor-v2.html',
    'home.html': 'home.html',
    'report.html': 'report.html'
};

export function createApp(aiConfig) {
    const app = express();
    app.use(cors());
    app.use(express.json());
    app.use('/api/questions', questions);
    app.use('/api/ai', createAiRouter(aiConfig));
    app.use(express.static(publicDir, { index: 'final.html' }));

    // Keep bookmarked prototype URLs working without duplicating HTML.
    for (const [oldName, file] of Object.entries(legacyPages)) {
        app.get('/' + oldName, (req, res) => {
            res.sendFile('examples/' + file, { root: publicDir });
        });
    }
    return app;
}
