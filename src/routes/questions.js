import { Router } from 'express';
import { readFile } from 'node:fs/promises';

const router = Router();
const DATA_PATH = new URL('../../data/questions.json', import.meta.url);

// Backend configuration for question counts
const CONFIG = {
    UNIT_QUESTION_COUNT: 10,  // Each unit practice gets 10 questions
    COMPREHENSIVE_UNIT_COUNT: 7 // Comprehensive training picks 7 from each unit
};

async function readQuestions() {
    return JSON.parse(await readFile(DATA_PATH, 'utf8'));
}

// API endpoint to get all questions for comprehensive training (controlled count)
router.get('/', async (req, res) => {
    try {
        const allQuestions = await readQuestions();

        const result = { units: {} };

        // Return only a controlled subset for each unit
        for (const [unitId, unitQuestions] of Object.entries(allQuestions.units)) {
            const shuffled = [...unitQuestions].sort(() => 0.5 - Math.random());
            result.units[unitId] = shuffled.slice(0, CONFIG.COMPREHENSIVE_UNIT_COUNT);
        }

        res.json(result);
    } catch (error) {
        console.error('Error reading questions:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// API endpoint to get questions for a specific unit (controlled count)
router.get('/units/:unitId', async (req, res) => {
    try {
        const { unitId } = req.params;
        const questions = await readQuestions();

        if (questions.units && questions.units[unitId]) {
            const shuffled = [...questions.units[unitId]].sort(() => 0.5 - Math.random());
            res.json(shuffled.slice(0, CONFIG.UNIT_QUESTION_COUNT));
        } else {
            res.status(404).json({ error: 'Unit not found' });
        }
    } catch (error) {
        console.error('Error reading unit questions:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// API endpoint to get AI mode questions
router.get('/ai', async (req, res) => {
    try {
        const questions = await readQuestions();
        res.json(questions.aiMode || []);
    } catch (error) {
        console.error('Error reading AI questions:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

export default router;
